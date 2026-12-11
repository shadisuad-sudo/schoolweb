import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gradeOptions, subjectOptions } from "../curricula.js";
import { readCustomLessons, useCustomLessons, writeCustomLessons } from "../customLessons.js";

const MAX_FILE_BYTES = 1_000_000;
const MAX_LESSON_ASSETS_BYTES = 1_500_000;
const MAX_IMAGES = 3;

const gameTypeOptions = [
  { value: "counting", label: "العدّ" },
  { value: "matching", label: "المطابقة" },
  { value: "drag-drop", label: "السحب والإفلات" },
  { value: "interactive_story", label: "قصة تفاعلية" },
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error(`تعذرت قراءة الملف ${file.name}.`));
    };
    reader.onerror = () => reject(reader.error || new Error(`تعذرت قراءة الملف ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

function parseLines(value) {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
}

function normalizeDigits(value) {
  const arabicDigits = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
  return String(value).replace(/[٠-٩]/g, (digit) => arabicDigits[digit]);
}

function makeAnswerOptions(text, correct) {
  const options = parseLines(text);
  if (!options.some((option) => normalizeDigits(option) === normalizeDigits(correct))) options.unshift(correct);
  if (options.length < 2) options.push(String(Number(normalizeDigits(correct)) + 1));
  return [...new Set(options)];
}

function makeGame(form) {
  const prompt = form.gamePrompt.trim() || `هيا نتعلم عن ${form.title.trim()}.`;
  const game = { title: `لعبة ${form.title.trim()}`, prompt };

  if (form.gameType === "counting") {
    const correct = normalizeDigits(form.gameAnswer.trim() || "1");
    const count = Number(correct);
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      throw new Error("لعبة العدّ تحتاج إجابة صحيحة من 1 إلى 20.");
    }
    return {
      ...game,
      displayCount: count,
      item: form.gameItem.trim() || "⭐",
      options: makeAnswerOptions(form.answerOptionsText, correct),
      correct,
    };
  }

  if (form.gameType === "drag-drop") {
    const leftCount = Number(normalizeDigits(form.leftCount));
    const rightCount = Number(normalizeDigits(form.rightCount));
    if (!Number.isInteger(leftCount) || !Number.isInteger(rightCount) || leftCount < 0 || rightCount < 0) {
      throw new Error("أدخل أعداداً صحيحة غير سالبة في طرفي العملية.");
    }
    const expected = form.operator === "-" ? leftCount - rightCount : leftCount + rightCount;
    if (expected < 0 || expected > 20) throw new Error("يجب أن تكون نتيجة العملية بين 0 و20.");
    const enteredAnswer = form.gameAnswer.trim() ? Number(normalizeDigits(form.gameAnswer)) : expected;
    if (!Number.isInteger(enteredAnswer) || enteredAnswer !== expected) {
      throw new Error("الإجابة يجب أن تطابق ناتج العملية.");
    }
    const correct = String(
      form.operator === "-" ? leftCount - rightCount : leftCount + rightCount,
    );
    return {
      ...game,
      equation: `${leftCount} ${form.operator === "-" ? "−" : "+"} ${rightCount} = ؟`,
      leftCount,
      rightCount,
      operator: form.operator,
      visualCount: Math.min(leftCount + rightCount, 16),
      options: makeAnswerOptions(form.answerOptionsText, correct),
      correct,
    };
  }

  if (form.gameType === "matching") {
    const pairs = parseLines(form.pairsText).map((line, index) => {
      const [left, ...rightParts] = line.split("|");
      const right = rightParts.join("|").trim();
      if (!left?.trim() || !right) {
        throw new Error(`اكتب زوج المطابقة رقم ${index + 1} بهذا الشكل: كلمة | معنى.`);
      }
      return { left: left.trim(), right };
    });
    if (pairs.length < 2) throw new Error("أضف زوجين على الأقل للعبة المطابقة.");
    return { ...game, pairs };
  }

  const firstIsCorrect = form.storyCorrect === "first";
  const successFeedback = "اختيار موفق! هيا نتابع القصة.";
  const retryFeedback = "فكّر في هدف الدرس، ثم جرّب مرة أخرى.";
  return {
    ...game,
    startSceneId: "start",
    scenes: [
      {
        id: "start",
        title: form.title.trim(),
        illustration: "📚✨",
        imageDescription: `مشهد تعليمي عن ${form.title.trim()}`,
        text: form.objectivesText.trim().split(/\r?\n/).find(Boolean) || `هيا نكتشف ${form.title.trim()} معاً.`,
        question: prompt,
        choices: [
          {
            id: "choice-one",
            label: form.storyChoiceOne.trim() || "أستكشف الفكرة الأولى",
            nextSceneId: firstIsCorrect ? "ending" : "try-again",
            feedback: firstIsCorrect ? successFeedback : retryFeedback,
          },
          {
            id: "choice-two",
            label: form.storyChoiceTwo.trim() || "أستكشف الفكرة الثانية",
            nextSceneId: firstIsCorrect ? "try-again" : "ending",
            feedback: firstIsCorrect ? retryFeedback : successFeedback,
          },
        ],
      },
      {
        id: "try-again",
        title: "فرصة أخرى",
        illustration: "💡🌱",
        imageDescription: "مصباح صغير يرمز إلى التفكير",
        text: "تذكّر ما تريد تعلمه، ثم اختر الفكرة التي تساعدك على ذلك.",
        question: "هل أنت مستعد للمتابعة؟",
        choices: [{
          id: "continue",
          label: "نعم، أكمل القصة",
          nextSceneId: "ending",
          feedback: "أحسنت المحاولة، والتعلم خطوة خطوة.",
        }],
      },
      {
        id: "ending",
        title: "نهاية سعيدة",
        illustration: "⭐📖🎉",
        imageDescription: "نجمة وكتاب في نهاية القصة",
        text: `تعرفت إلى فكرة جديدة في ${form.title.trim()}.`,
        isEnding: true,
        reward: "أحسنت! أكملت القصة وتعلمت فكرة جديدة.",
      },
    ],
  };
}

function getLocalId() {
  return `custom-${globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`}`;
}

function validateExternalUrl(value, label) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error(`أدخل رابطاً صحيحاً لـ${label}.`);
  }
  if (url.protocol !== "https:") throw new Error(`يجب أن يبدأ رابط ${label} بـ https://.`);
  return url.href;
}

function mediaSize(videoAsset, worksheetAsset, imageAssets) {
  return (videoAsset?.size || 0)
    + (worksheetAsset?.size || 0)
    + imageAssets.reduce((total, asset) => total + asset.size, 0);
}

function getStoredAssetSize(asset) {
  if (Number.isFinite(asset?.size)) return asset.size;
  const encoded = asset?.dataUrl?.split(",")[1] || "";
  return Math.floor(encoded.length * 3 / 4);
}

function formatSize(bytes) {
  return bytes === 0 ? "0 كيلوبايت" : `${Math.max(1, Math.round(bytes / 1024))} كيلوبايت`;
}

export default function AdminDashboard() {
  const { lessons, error: storageError } = useCustomLessons();
  const formRef = useRef(null);
  const videoInputRef = useRef(null);
  const worksheetInputRef = useRef(null);
  const imagesInputRef = useRef(null);
  const [grade, setGrade] = useState(1);
  const [subject, setSubject] = useState("math");
  const [title, setTitle] = useState("");
  const [objectivesText, setObjectivesText] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoAsset, setVideoAsset] = useState(null);
  const [worksheetAsset, setWorksheetAsset] = useState(null);
  const [imageAssets, setImageAssets] = useState([]);
  const [gameType, setGameType] = useState("counting");
  const [gamePrompt, setGamePrompt] = useState("");
  const [gameAnswer, setGameAnswer] = useState("");
  const [answerOptionsText, setAnswerOptionsText] = useState("1\n2\n3");
  const [gameItem, setGameItem] = useState("⭐");
  const [leftCount, setLeftCount] = useState("1");
  const [rightCount, setRightCount] = useState("1");
  const [operator, setOperator] = useState("+");
  const [pairsText, setPairsText] = useState("");
  const [storyChoiceOne, setStoryChoiceOne] = useState("");
  const [storyChoiceTwo, setStoryChoiceTwo] = useState("");
  const [storyCorrect, setStoryCorrect] = useState("first");
  const [editingId, setEditingId] = useState(null);
  const [isReadingFiles, setIsReadingFiles] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    document.title = "لوحة التحكم | رحلة التعلّم";
  }, []);

  async function handleVideoFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    if (!file.type.startsWith("video/")) {
      setFeedback({ type: "error", text: "اختر ملف فيديو بصيغة يدعمها المتصفح." });
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES || mediaSize(null, worksheetAsset, imageAssets) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setFeedback({ type: "error", text: "الملفات المحلية محدودة الحجم؛ اختر فيديو أصغر من 1MB أو استخدم رابط فيديو." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      setVideoAsset({ name: file.name, size: file.size, type: file.type, dataUrl: await readFileAsDataUrl(file) });
      setVideoUrl("");
    } catch (readError) {
      setFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة الفيديو." });
    } finally {
      setIsReadingFiles(false);
    }
  }

  async function handleWorksheetFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    if (file.type !== "application/pdf") {
      setFeedback({ type: "error", text: "يجب أن تكون ورقة العمل ملف PDF." });
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES || mediaSize(videoAsset, null, imageAssets) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setFeedback({ type: "error", text: "الملفات المحلية محدودة الحجم؛ اختر ملف PDF أصغر من 1MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      setWorksheetAsset({ name: file.name, size: file.size, type: file.type, dataUrl: await readFileAsDataUrl(file) });
    } catch (readError) {
      setFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة ملف PDF." });
    } finally {
      setIsReadingFiles(false);
    }
  }

  async function handleImageFiles(event) {
    const files = [...(event.target.files || [])];
    if (!files.length) return;
    setFeedback(null);
    if (files.length > MAX_IMAGES) {
      setFeedback({ type: "error", text: `يمكن إرفاق ${MAX_IMAGES} صور كحد أقصى للدرس.` });
      event.target.value = "";
      return;
    }
    const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (files.some((file) => !acceptedImageTypes.includes(file.type))) {
      setFeedback({ type: "error", text: "استخدم صور PNG أو JPEG أو WebP أو GIF." });
      event.target.value = "";
      return;
    }
    if (files.some((file) => file.size > MAX_FILE_BYTES)
      || mediaSize(videoAsset, worksheetAsset, []) + files.reduce((total, file) => total + file.size, 0) > MAX_LESSON_ASSETS_BYTES) {
      setFeedback({ type: "error", text: "كل ملف يجب أن يكون أصغر من 1MB، ومجموع ملفات الدرس لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      const assets = await Promise.all(files.map(async (file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: await readFileAsDataUrl(file),
      })));
      setImageAssets(assets);
    } catch (readError) {
      setFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة الصور." });
    } finally {
      setIsReadingFiles(false);
    }
  }

  function resetForm() {
    formRef.current?.reset();
    setTitle("");
    setObjectivesText("");
    setVideoUrl("");
    setVideoAsset(null);
    setWorksheetAsset(null);
    setImageAssets([]);
    setGameType("counting");
    setGamePrompt("");
    setGameAnswer("");
    setAnswerOptionsText("1\n2\n3");
    setGameItem("⭐");
    setLeftCount("1");
    setRightCount("1");
    setOperator("+");
    setPairsText("");
    setStoryChoiceOne("");
    setStoryChoiceTwo("");
    setStoryCorrect("first");
    if (videoInputRef.current) videoInputRef.current.value = "";
    if (worksheetInputRef.current) worksheetInputRef.current.value = "";
    if (imagesInputRef.current) imagesInputRef.current.value = "";
  }

  function startEditing(lesson) {
    const game = lesson.game;
    const startScene = game.scenes?.find((scene) => scene.id === game.startSceneId) || game.scenes?.[0];
    setEditingId(lesson.id);
    setGrade(lesson.grade);
    setSubject(lesson.subject);
    setTitle(lesson.title);
    setObjectivesText((lesson.objectives || []).join("\n"));
    setVideoUrl(lesson.video?.type === "external" ? lesson.video.url : "");
    setVideoAsset(lesson.video?.type === "uploaded" && lesson.video.dataUrl
      ? {
        name: lesson.video.fileName || "video",
        size: getStoredAssetSize(lesson.video),
        type: lesson.video.mimeType || "video/mp4",
        dataUrl: lesson.video.dataUrl,
      }
      : null);
    setWorksheetAsset(lesson.worksheet?.dataUrl
      ? {
        name: lesson.worksheet.fileName || "worksheet.pdf",
        size: getStoredAssetSize(lesson.worksheet),
        type: "application/pdf",
        dataUrl: lesson.worksheet.dataUrl,
      }
      : null);
    setImageAssets((lesson.images || []).map((image) => ({
      name: image.name || "image",
      size: getStoredAssetSize(image),
      type: "image/png",
      dataUrl: image.dataUrl,
    })));
    setGameType(lesson.gameType);
    setGamePrompt(game.prompt || "");
    setGameAnswer(game.correct || "");
    setAnswerOptionsText((game.options || []).join("\n") || "1\n2\n3");
    setGameItem(game.item || "⭐");
    setLeftCount(String(game.leftCount ?? 1));
    setRightCount(String(game.rightCount ?? 1));
    setOperator(game.operator || "+");
    setPairsText((game.pairs || []).map((pair) => `${pair.left} | ${pair.right}`).join("\n"));
    setStoryChoiceOne(startScene?.choices?.[0]?.label || "");
    setStoryChoiceTwo(startScene?.choices?.[1]?.label || "");
    setStoryCorrect(startScene?.choices?.[0]?.nextSceneId === "ending" ? "first" : "second");
    setFeedback(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function cancelEditing() {
    resetForm();
    setEditingId(null);
    setFeedback(null);
  }

  function saveLesson(event) {
    event.preventDefault();
    setFeedback(null);
    try {
      if (!title.trim()) throw new Error("اكتب عنوان الدرس.");
      const objectives = parseLines(objectivesText);
      if (objectives.length === 0) throw new Error("أضف هدفاً واحداً على الأقل، كل هدف في سطر.");
      if (isReadingFiles) throw new Error("انتظر حتى يكتمل تجهيز الملفات.");

      const game = makeGame({
        title,
        objectivesText,
        gameType,
        gamePrompt,
        gameAnswer,
        answerOptionsText,
        gameItem,
        leftCount,
        rightCount,
        operator,
        pairsText,
        storyChoiceOne,
        storyChoiceTwo,
        storyCorrect,
      });
      const videoHref = videoAsset ? "" : validateExternalUrl(videoUrl, "الفيديو");
      const currentLessons = readCustomLessons();
      const existingLesson = currentLessons.find((item) => item.id === editingId);
      if (editingId && !existingLesson) throw new Error("تعذر العثور على الدرس المطلوب تعديله.");
      const lesson = {
        id: editingId || getLocalId(),
        grade: Number(grade),
        subject,
        title: title.trim(),
        objectives,
        video: videoAsset
          ? {
            title: title.trim(),
            type: "uploaded",
            fileName: videoAsset.name,
            size: videoAsset.size,
            mimeType: videoAsset.type,
            dataUrl: videoAsset.dataUrl,
          }
          : videoHref
            ? { title: title.trim(), type: "external", url: videoHref }
            : undefined,
        worksheet: worksheetAsset
          ? {
            title: `ورقة عمل: ${title.trim()}`,
            printable: true,
            fileName: worksheetAsset.name,
            size: worksheetAsset.size,
            dataUrl: worksheetAsset.dataUrl,
          }
          : { title: `ورقة عمل: ${title.trim()}`, printable: true },
        images: imageAssets.map(({ name, size, dataUrl }) => ({ name, alt: name, size, dataUrl })),
        gameType,
        game,
        assessment: [],
        createdAt: existingLesson?.createdAt || new Date().toISOString(),
      };
      writeCustomLessons(editingId
        ? currentLessons.map((item) => (item.id === editingId ? lesson : item))
        : [lesson, ...currentLessons]);
      setFeedback({
        type: "success",
        text: editingId ? "تم تحديث الدرس محلياً." : "تم حفظ الدرس محلياً. سيظهر في قائمة دروس الصف والمادة.",
      });
      resetForm();
      setEditingId(null);
    } catch (saveError) {
      setFeedback({ type: "error", text: saveError instanceof Error ? saveError.message : "تعذر حفظ الدرس." });
    }
  }

  function deleteLesson(id) {
    try {
      writeCustomLessons(readCustomLessons().filter((lesson) => lesson.id !== id));
      if (id === editingId) cancelEditing();
      setFeedback({ type: "success", text: "تم حذف الدرس من هذا المتصفح." });
    } catch (deleteError) {
      setFeedback({ type: "error", text: deleteError instanceof Error ? deleteError.message : "تعذر حذف الدرس." });
    }
  }

  const selectedAssetSize = mediaSize(videoAsset, worksheetAsset, imageAssets);

  return (
    <main className="admin-shell" dir="rtl">
      <header className="admin-heading">
        <div>
          <p className="eyebrow">إدارة المحتوى · تخزين محلي</p>
          <h1>لوحة تحكم الدروس</h1>
          <p>أضف درساً تجريبياً يظهر بجانب المناهج الثابتة، في هذا المتصفح فقط.</p>
        </div>
        <span className="admin-local-badge">محلي فقط</span>
      </header>

      <div className="admin-notice" role="note">
        لا تُرفع الملفات إلى خادم؛ تحفظ في تخزين المتصفح. الحد الأقصى للملف 1MB ولمجموع ملفات الدرس 1.5MB.
        استخدم رابط فيديو خارجي للفيديوهات الكبيرة، وتجنب الملفات الخاصة على جهاز مشترك.
      </div>

      {storageError && <p className="admin-feedback is-error" role="alert">{storageError}</p>}
      {feedback && <p className={`admin-feedback is-${feedback.type}`} role="status">{feedback.text}</p>}

      <form className="admin-form" ref={formRef} onSubmit={saveLesson}>
        <section className="admin-form-section">
          <h2>بيانات الدرس</h2>
          <div className="admin-fields-grid">
            <label>
              الصف
              <select value={grade} onChange={(event) => setGrade(Number(event.target.value))}>
                {gradeOptions.map((option) => (
                  <option key={option.value} value={option.value}>الصف {option.label}</option>
                ))}
              </select>
            </label>
            <label>
              المادة
              <select value={subject} onChange={(event) => setSubject(event.target.value)}>
                {subjectOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="admin-field-wide">
              عنوان الدرس
              <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={100} required />
            </label>
            <label className="admin-field-wide">
              الأهداف (هدف في كل سطر)
              <textarea value={objectivesText} onChange={(event) => setObjectivesText(event.target.value)} rows={4} required />
            </label>
          </div>
        </section>

        <section className="admin-form-section">
          <h2>المواد المرفقة</h2>
          <div className="admin-fields-grid">
            <label className="admin-field-wide">
              رابط فيديو HTTPS أو YouTube
              <input
                type="url"
                value={videoUrl}
                onChange={(event) => {
                  setVideoUrl(event.target.value);
                  if (event.target.value) setVideoAsset(null);
                  if (videoInputRef.current) videoInputRef.current.value = "";
                }}
                placeholder="https://youtu.be/..."
              />
            </label>
            <label>
              أو اختر ملف فيديو (حتى 1MB)
              <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoFile} />
              {videoAsset && <small>جاهز: {videoAsset.name}</small>}
            </label>
            <label>
              ورقة عمل PDF (حتى 1MB)
              <input ref={worksheetInputRef} type="file" accept="application/pdf,.pdf" onChange={handleWorksheetFile} />
              {worksheetAsset && <small>جاهز: {worksheetAsset.name}</small>}
            </label>
            <label className="admin-field-wide">
              صور الدرس (حتى {MAX_IMAGES} صور)
              <input ref={imagesInputRef} type="file" accept="image/*" multiple onChange={handleImageFiles} />
              {imageAssets.length > 0 && <small>{imageAssets.length} صور · {formatSize(imageAssets.reduce((total, image) => total + image.size, 0))}</small>}
            </label>
          </div>
          <p className="admin-file-meter">حجم الملفات المختارة: {formatSize(selectedAssetSize)} من {formatSize(MAX_LESSON_ASSETS_BYTES)}</p>
        </section>

        <section className="admin-form-section">
          <h2>اللعبة</h2>
          <div className="admin-fields-grid">
            <label className="admin-field-wide">
              نوع اللعبة
              <select value={gameType} onChange={(event) => setGameType(event.target.value)}>
                {gameTypeOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </label>
            <label className="admin-field-wide">
              سؤال أو تعليمات اللعبة
              <input value={gamePrompt} onChange={(event) => setGamePrompt(event.target.value)} placeholder="مثال: كم نجمة في السماء؟" />
            </label>
            {gameType === "counting" && (
              <>
                <label>
                  عدد العناصر الصحيح (1-20)
                  <input type="number" min="1" max="20" value={gameAnswer} onChange={(event) => setGameAnswer(event.target.value)} placeholder="1" />
                </label>
                <label>
                  رمز العنصر
                  <input value={gameItem} onChange={(event) => setGameItem(event.target.value)} maxLength={4} />
                </label>
                <label className="admin-field-wide">
                  بطاقات الأعداد (واحد في كل سطر)
                  <textarea value={answerOptionsText} onChange={(event) => setAnswerOptionsText(event.target.value)} rows={3} />
                </label>
              </>
            )}
            {gameType === "drag-drop" && (
              <>
                <label>
                  العدد الأول
                  <input type="number" min="0" value={leftCount} onChange={(event) => setLeftCount(event.target.value)} />
                </label>
                <label>
                  العملية
                  <select value={operator} onChange={(event) => setOperator(event.target.value)}>
                    <option value="+">جمع (+)</option>
                    <option value="-">طرح (−)</option>
                  </select>
                </label>
                <label>
                  العدد الثاني
                  <input type="number" min="0" value={rightCount} onChange={(event) => setRightCount(event.target.value)} />
                </label>
                <label>
                  الإجابة الصحيحة (اختياري)
                  <input value={gameAnswer} onChange={(event) => setGameAnswer(event.target.value)} placeholder="تحسب تلقائياً من العملية" />
                </label>
                <label className="admin-field-wide">
                  بطاقات الإجابة (واحد في كل سطر)
                  <textarea value={answerOptionsText} onChange={(event) => setAnswerOptionsText(event.target.value)} rows={3} />
                </label>
              </>
            )}
            {gameType === "matching" && (
              <label className="admin-field-wide">
                أزواج المطابقة (زوج في كل سطر، افصل بين العنصرين بعلامة |)
                <textarea value={pairsText} onChange={(event) => setPairsText(event.target.value)} rows={4} placeholder={"قلم | أداة للكتابة\nكتاب | نقرأ فيه"} />
              </label>
            )}
            {gameType === "interactive_story" && (
              <>
                <label>
                  الخيار الأول
                  <input value={storyChoiceOne} onChange={(event) => setStoryChoiceOne(event.target.value)} placeholder="أختار الفكرة المناسبة" />
                </label>
                <label>
                  الخيار الثاني
                  <input value={storyChoiceTwo} onChange={(event) => setStoryChoiceTwo(event.target.value)} placeholder="أجرب خياراً آخر" />
                </label>
                <label className="admin-field-wide">
                  الخيار الأفضل في بداية القصة
                  <select value={storyCorrect} onChange={(event) => setStoryCorrect(event.target.value)}>
                    <option value="first">الخيار الأول</option>
                    <option value="second">الخيار الثاني</option>
                  </select>
                </label>
              </>
            )}
          </div>
        </section>

        <div className="admin-form-actions">
          <button type="submit" className="primary-button admin-submit" disabled={isReadingFiles || Boolean(storageError)}>
            {isReadingFiles ? "جارٍ تجهيز الملفات..." : editingId ? "حفظ التعديلات" : "حفظ الدرس"}
          </button>
          {editingId && <button type="button" className="secondary-button" onClick={cancelEditing}>إلغاء التعديل</button>}
        </div>
      </form>

      <section className="admin-lessons-section">
        <div className="admin-list-heading">
          <h2>الدروس المضافة ({lessons.length})</h2>
          <span>تُحفظ على هذا المتصفح فقط</span>
        </div>
        {lessons.length === 0 ? (
          <p className="admin-empty">لا توجد دروس مضافة بعد.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">الدرس</th>
                  <th scope="col">الصف والمادة</th>
                  <th scope="col">مرفقات</th>
                  <th scope="col">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((lesson) => (
                  <tr key={lesson.id}>
                    <td>{lesson.title}</td>
                    <td>الصف {lesson.grade} · {subjectOptions.find((option) => option.value === lesson.subject)?.label || lesson.subject}</td>
                    <td>
                      {[lesson.video && "فيديو", lesson.worksheet?.dataUrl && "PDF", lesson.images?.length && `${lesson.images.length} صور`].filter(Boolean).join("، ") || "لا يوجد"}
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <Link className="admin-open-link" to={`/lesson/${lesson.id}?grade=${lesson.grade}&subject=${lesson.subject}`}>فتح</Link>
                        <Link className="admin-open-link" to={`/lessons/${lesson.grade}/${lesson.subject}`}>القائمة</Link>
                        <button type="button" className="admin-open-link" onClick={() => startEditing(lesson)}>تعديل</button>
                        <button type="button" className="admin-delete-button" onClick={() => deleteLesson(lesson.id)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
