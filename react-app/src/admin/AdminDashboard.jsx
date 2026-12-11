import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAvailableGrades,
  getCurriculum,
  getUnits,
  gradeOptions,
  subjectOptions,
} from "../curricula.js";
import { removeCustomLesson, saveCustomLesson, useCustomLessons } from "../customLessons.js";
import {
  getLessonMediaKey,
  saveLessonMediaEntry,
  useLessonMedia,
} from "../lessonMedia.js";
import { createRecordId, isSupabaseConfigured, uploadLessonAsset } from "../supabaseClient.js";

const MAX_FILE_BYTES = 1_000_000;
const MAX_LESSON_ASSETS_BYTES = 1_500_000;
const PRESENTATION_MIME_TYPES = {
  pdf: "application/pdf",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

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
  return createRecordId();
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

function getUrlInputs(urls, legacyUrl = "") {
  const validUrls = Array.isArray(urls) ? urls.filter((url) => typeof url === "string") : [];
  if (validUrls.length) return validUrls;
  return typeof legacyUrl === "string" && legacyUrl ? [legacyUrl] : [""];
}

function validateUrlInputs(urls, label) {
  return urls.map((url) => validateExternalUrl(url, label)).filter(Boolean);
}

function MultipleUrlField({ label, values, onChange, placeholder }) {
  const inputs = values.length ? values : [""];

  return (
    <div className="admin-field-wide admin-multiple-links">
      <span>{label}</span>
      {inputs.map((value, index) => (
        <div className="admin-multiple-link-row" key={index}>
          <input
            type="url"
            aria-label={`${label} ${index + 1}`}
            value={value}
            onChange={(event) => onChange(inputs.map((item, itemIndex) => (
              itemIndex === index ? event.target.value : item
            )))}
            placeholder={placeholder}
          />
          <button
            type="button"
            className="admin-delete-button"
            aria-label={`حذف الرابط ${index + 1} من ${label}`}
            onClick={() => {
              const nextInputs = inputs.filter((_, itemIndex) => itemIndex !== index);
              onChange(nextInputs.length ? nextInputs : [""]);
            }}
          >
            حذف
          </button>
        </div>
      ))}
      <button
        type="button"
        className="secondary-button admin-add-link"
        onClick={() => onChange([...inputs, ""])}
      >
        إضافة رابط آخر
      </button>
    </div>
  );
}

function validateGameFileUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^data:text\/html;base64,[a-z0-9+/=]+$/i.test(trimmed)) return trimmed;

  let url;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("اختر ملف لعبة HTML مرفوعاً.");
  }
  if (
    url.protocol !== "https:"
    || url.username
    || url.password
    || !/\.html?$/i.test(url.pathname)
  ) {
    throw new Error("يجب أن يكون رابط لعبة HTML آمناً وينتهي بـ .html أو .htm.");
  }
  return url.href;
}

async function readHtmlGameAsset(file) {
  if (!/\.(?:html?|htm)$/i.test(file.name)) {
    throw new Error("اختر ملفاً بامتداد .html أو .htm.");
  }
  if (file.size > MAX_FILE_BYTES) throw new Error("يجب أن يكون ملف اللعبة أصغر من 1MB.");
  const dataUrl = await readFileAsDataUrl(file);
  const separator = dataUrl.indexOf(",");
  if (separator < 0) throw new Error(`تعذرت قراءة الملف ${file.name}.`);
  return {
    name: file.name,
    size: file.size,
    type: "text/html",
    dataUrl: `data:text/html;base64,${dataUrl.slice(separator + 1)}`,
  };
}

async function readPresentationAsset(file) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const type = Object.hasOwn(PRESENTATION_MIME_TYPES, extension)
    ? PRESENTATION_MIME_TYPES[extension]
    : "";
  if (!type) throw new Error("اختر ملف PDF أو PowerPoint بصيغة .ppt أو .pptx.");
  if (file.size > MAX_FILE_BYTES) throw new Error("يجب أن يكون ملف العرض أصغر من 1MB.");
  const dataUrl = await readFileAsDataUrl(file);
  const separator = dataUrl.indexOf(",");
  if (separator < 0) throw new Error(`تعذرت قراءة الملف ${file.name}.`);
  return {
    name: file.name,
    size: file.size,
    type,
    dataUrl: `data:${type};base64,${dataUrl.slice(separator + 1)}`,
  };
}

function validatePresentationUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (
    /^data:application\/pdf;base64,[a-z0-9+/=]+$/i.test(trimmed)
    || /^data:application\/vnd\.(?:ms-powerpoint|openxmlformats-officedocument\.presentationml\.presentation);base64,[a-z0-9+/=]+$/i.test(trimmed)
  ) {
    return trimmed;
  }
  return validateExternalUrl(trimmed, "العرض التقديمي");
}

function mediaSize(videoAsset, worksheetAsset, imageAssets, gameAsset, presentationAsset) {
  return (videoAsset?.size || 0)
    + (worksheetAsset?.size || 0)
    + imageAssets.reduce((total, asset) => total + (asset?.size || 0), 0)
    + (gameAsset?.size || 0)
    + (Array.isArray(presentationAsset)
      ? presentationAsset.reduce((total, item) => total + (item.file?.size || 0), 0)
      : presentationAsset?.size || 0);
}

function getStoredAssetSize(asset) {
  if (Number.isFinite(asset?.size)) return asset.size;
  const encoded = asset?.dataUrl?.split(",")[1] || "";
  return Math.floor(encoded.length * 3 / 4);
}

function getCurriculumLessons(grade, subject) {
  const curriculum = getCurriculum(grade, subject);
  return curriculum
    ? getUnits(curriculum).flatMap((unit) => unit.lessons.map((lesson) => ({
      ...lesson,
      unitTitle: unit.title,
    })))
    : [];
}

function getVideoMimeType(dataUrl) {
  return dataUrl?.match(/^data:(video\/[^;,]+);base64,/i)?.[1] || "video/mp4";
}

function makeEmptyImageDraft(id = createRecordId()) {
  return { id, name: "", size: 0, type: "", dataUrl: "", url: "" };
}

function makeEmptyPresentationDraft(id = createRecordId()) {
  return { id, url: "", file: null, name: "", mimeType: "" };
}

function makePresentationDrafts(urls, legacyUrl = "", fileNames = [], mimeTypes = [], legacyName = "", legacyMimeType = "", key = "") {
  const values = Array.isArray(urls) && urls.length
    ? urls.filter((url) => typeof url === "string" && url)
    : legacyUrl ? [legacyUrl] : [];
  if (!values.length) return [makeEmptyPresentationDraft(`${key || "presentation"}-0`)];

  return values.map((url, index) => {
    const dataMimeType = url.match(/^data:(application\/[^;,]+);base64,/i)?.[1] || "";
    const mimeType = mimeTypes[index] || (index === 0 ? legacyMimeType : "") || dataMimeType;
    const name = fileNames[index] || (index === 0 ? legacyName : "") || "عرض تقديمي";
    const isDataUrl = url.startsWith("data:");
    return {
      id: `${key || "presentation"}-${index}`,
      url: isDataUrl ? "" : url,
      file: isDataUrl
        ? { name, size: getStoredAssetSize({ dataUrl: url }), type: mimeType, dataUrl: url }
        : null,
      name,
      mimeType,
    };
  });
}

function makeMediaDraft(key, savedMedia = {}) {
  const videoValue = savedMedia.videoUrl || "";
  const isVideoDataUrl = videoValue.startsWith("data:video/");
  const videoUrls = getUrlInputs(savedMedia.videoUrls, isVideoDataUrl ? "" : videoValue);
  const worksheetValue = savedMedia.worksheetPdfUrl || "";
  const isWorksheetDataUrl = worksheetValue.startsWith("data:application/pdf;");
  const worksheetUrls = getUrlInputs(savedMedia.worksheetUrls, isWorksheetDataUrl ? "" : worksheetValue);
  return {
    key,
    externalGameUrls: getUrlInputs(savedMedia.externalGameUrls, savedMedia.externalGameUrl || ""),
    gameFileUrl: savedMedia.gameFileUrl || "",
    gameFileName: savedMedia.gameFileName || "",
    gameFile: null,
    presentations: makePresentationDrafts(
      savedMedia.presentationUrls,
      savedMedia.presentationUrl || "",
      savedMedia.presentationFileNames || [],
      savedMedia.presentationMimeTypes || [],
      savedMedia.presentationFileName || "",
      savedMedia.presentationMimeType || "",
      `${key}-presentation`,
    ),
    videoUrls,
    videoFile: isVideoDataUrl
      ? {
        name: "فيديو محفوظ",
        size: getStoredAssetSize({ dataUrl: videoValue }),
        type: getVideoMimeType(videoValue),
        dataUrl: videoValue,
      }
      : null,
    worksheetUrls,
    worksheetFile: isWorksheetDataUrl
      ? {
        name: "ورقة عمل محفوظة.pdf",
        size: getStoredAssetSize({ dataUrl: worksheetValue }),
        type: "application/pdf",
        dataUrl: worksheetValue,
      }
      : null,
    images: (savedMedia.imageUrls || []).length
      ? savedMedia.imageUrls.map((url, index) => ({
        id: `${key}-image-${index}`,
        name: `صورة ${index + 1}`,
        size: url.startsWith("data:") ? getStoredAssetSize({ dataUrl: url }) : 0,
        ...(url.startsWith("data:") ? { dataUrl: url } : { url }),
      }))
      : [makeEmptyImageDraft(`${key}-image-new`)],
  };
}

function formatSize(bytes) {
  return bytes === 0 ? "0 كيلوبايت" : `${Math.max(1, Math.round(bytes / 1024))} كيلوبايت`;
}

export default function AdminDashboard() {
  const { lessons, error: storageError } = useCustomLessons();
  const { media: savedLessonMedia, error: mediaStorageError, loaded: mediaStorageLoaded } = useLessonMedia();
  const formRef = useRef(null);
  const videoInputRef = useRef(null);
  const worksheetInputRef = useRef(null);
  const gameInputRef = useRef(null);
  const attachedVideoInputRef = useRef(null);
  const attachedWorksheetInputRef = useRef(null);
  const attachedGameInputRef = useRef(null);
  const [grade, setGrade] = useState(1);
  const [subject, setSubject] = useState("math");
  const [title, setTitle] = useState("");
  const [objectivesText, setObjectivesText] = useState("");
  const [videoUrls, setVideoUrls] = useState([""]);
  const [worksheetUrls, setWorksheetUrls] = useState([""]);
  const [videoAsset, setVideoAsset] = useState(null);
  const [worksheetAsset, setWorksheetAsset] = useState(null);
  const [imageAssets, setImageAssets] = useState(() => [makeEmptyImageDraft("new-image-0")]);
  const [gameAsset, setGameAsset] = useState(null);
  const [gameFileUrl, setGameFileUrl] = useState("");
  const [gameFileName, setGameFileName] = useState("");
  const [presentationItems, setPresentationItems] = useState(() => [makeEmptyPresentationDraft("new-presentation-0")]);
  const [gameType, setGameType] = useState("counting");
  const [externalGameUrls, setExternalGameUrls] = useState([""]);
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
  const [mediaGrade, setMediaGrade] = useState(3);
  const [mediaSubject, setMediaSubject] = useState("science");
  const [selectedMediaLessonId, setSelectedMediaLessonId] = useState(
    () => getCurriculumLessons(3, "science")[0]?.id || "",
  );
  const [attachmentDraft, setAttachmentDraft] = useState(null);
  const [mediaFeedback, setMediaFeedback] = useState(null);

  const mediaGrades = getAvailableGrades(mediaSubject);
  const curriculumLessons = getCurriculumLessons(mediaGrade, mediaSubject);
  const selectedMediaLesson = curriculumLessons.find((lesson) => lesson.id === selectedMediaLessonId);
  const selectedMediaKey = selectedMediaLesson
    ? getLessonMediaKey(mediaGrade, mediaSubject, selectedMediaLesson.id)
    : "";
  const selectedSavedMedia = selectedMediaKey ? savedLessonMedia[selectedMediaKey] : null;
  const savedMediaForSelectedLesson = selectedSavedMedia || savedLessonMedia[selectedMediaLessonId] || {};
  const currentAttachmentDraft = attachmentDraft?.key === selectedMediaKey
    ? attachmentDraft
    : makeMediaDraft(selectedMediaKey, savedMediaForSelectedLesson);
  const uploadedGameOptionsByUrl = new Map();
  lessons.forEach((lesson) => {
    if (lesson.gameFileUrl) {
      uploadedGameOptionsByUrl.set(lesson.gameFileUrl, {
        url: lesson.gameFileUrl,
        name: lesson.gameFileName || lesson.title,
      });
    }
  });
  Object.entries(savedLessonMedia).forEach(([key, media]) => {
    if (media.gameFileUrl) {
      uploadedGameOptionsByUrl.set(media.gameFileUrl, {
        url: media.gameFileUrl,
        name: media.gameFileName || key,
      });
    }
  });
  const uploadedGameOptions = [...uploadedGameOptionsByUrl.values()]
    .map((option, index) => ({ ...option, id: String(index) }));
  const {
    externalGameUrls: attachedExternalGameUrls,
    gameFile: attachedGameFile,
    gameFileUrl: attachedGameFileUrl,
    gameFileName: attachedGameFileName,
    presentations: attachedPresentations,
    videoUrls: attachedVideoUrls,
    videoFile: attachedVideoFile,
    worksheetUrls: attachedWorksheetUrls,
    worksheetFile: attachedWorksheetFile,
    images: attachedImages,
  } = currentAttachmentDraft;

  function updateAttachmentDraft(update) {
    setAttachmentDraft((current) => {
      const base = current?.key === selectedMediaKey
        ? current
        : makeMediaDraft(selectedMediaKey, savedMediaForSelectedLesson);
      return {
        ...base,
        ...(typeof update === "function" ? update(base) : update),
        key: selectedMediaKey,
      };
    });
  }

  function clearAttachedFileInputs() {
    if (attachedVideoInputRef.current) attachedVideoInputRef.current.value = "";
    if (attachedWorksheetInputRef.current) attachedWorksheetInputRef.current.value = "";
    if (attachedGameInputRef.current) attachedGameInputRef.current.value = "";
  }

  useEffect(() => {
    document.title = "لوحة التحكم | رحلة التعلّم";
  }, []);

  async function handleAttachedVideoFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMediaFeedback(null);
    if (!file.type.startsWith("video/")) {
      setMediaFeedback({ type: "error", text: "اختر ملف فيديو بصيغة يدعمها المتصفح." });
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES
      || mediaSize(null, attachedWorksheetFile, attachedImages, attachedGameFile, attachedPresentations) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setMediaFeedback({ type: "error", text: "اختر فيديو أصغر من 1MB، ومجموع الملفات لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      updateAttachmentDraft({
        videoFile: {
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: await readFileAsDataUrl(file),
        },
      });
    } catch (readError) {
      setMediaFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة الفيديو." });
    } finally {
      setIsReadingFiles(false);
    }
  }

  async function handleAttachedWorksheetFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMediaFeedback(null);
    if (file.type !== "application/pdf") {
      setMediaFeedback({ type: "error", text: "يجب أن تكون ورقة العمل ملف PDF." });
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES
      || mediaSize(attachedVideoFile, null, attachedImages, attachedGameFile, attachedPresentations) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setMediaFeedback({ type: "error", text: "اختر ملف PDF أصغر من 1MB، ومجموع الملفات لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      updateAttachmentDraft({
        worksheetFile: {
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: await readFileAsDataUrl(file),
        },
      });
    } catch (readError) {
      setMediaFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة ملف PDF." });
    } finally {
      setIsReadingFiles(false);
    }
  }

  async function handleAttachedImageFile(event, index) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMediaFeedback(null);
    const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!acceptedImageTypes.includes(file.type)) {
      setMediaFeedback({ type: "error", text: "استخدم صور PNG أو JPEG أو WebP أو GIF." });
      event.target.value = "";
      return;
    }
    const otherImages = attachedImages.filter((_, imageIndex) => imageIndex !== index);
    if (file.size > MAX_FILE_BYTES
      || mediaSize(attachedVideoFile, attachedWorksheetFile, otherImages, attachedGameFile, attachedPresentations) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setMediaFeedback({ type: "error", text: "كل ملف يجب أن يكون أصغر من 1MB، ومجموع ملفات الدرس لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      const image = {
        id: attachedImages[index]?.id || createRecordId(),
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: await readFileAsDataUrl(file),
      };
      updateAttachmentDraft((current) => ({
        images: current.images.map((item, imageIndex) => imageIndex === index ? image : item),
      }));
    } catch (readError) {
      setMediaFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة الصورة." });
    } finally {
      setIsReadingFiles(false);
    }
  }

  async function handleAttachedGameFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMediaFeedback(null);
    if (mediaSize(attachedVideoFile, attachedWorksheetFile, attachedImages, undefined, attachedPresentations) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setMediaFeedback({ type: "error", text: "يجب أن يكون ملف اللعبة أصغر من 1MB، ومجموع ملفات الدرس لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      const gameFile = await readHtmlGameAsset(file);
      updateAttachmentDraft({
        gameFile,
        gameFileUrl: "",
        gameFileName: gameFile.name,
      });
    } catch (readError) {
      setMediaFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة ملف اللعبة." });
      event.target.value = "";
    } finally {
      setIsReadingFiles(false);
    }
  }

  function selectAttachedGameFile(event) {
    const selected = uploadedGameOptions.find((option) => option.id === event.target.value);
    updateAttachmentDraft({
      gameFile: null,
      gameFileUrl: selected?.url || "",
      gameFileName: selected?.name || "",
    });
    if (attachedGameInputRef.current) attachedGameInputRef.current.value = "";
  }

  async function handleAttachedPresentationFile(event, index) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMediaFeedback(null);
    const otherPresentations = attachedPresentations.filter((_, itemIndex) => itemIndex !== index);
    if (mediaSize(attachedVideoFile, attachedWorksheetFile, attachedImages, attachedGameFile, otherPresentations) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setMediaFeedback({ type: "error", text: "يجب أن يكون ملف العرض أصغر من 1MB، ومجموع ملفات الدرس لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      const presentationFile = await readPresentationAsset(file);
      updateAttachmentDraft((current) => ({
        presentations: current.presentations.map((item, itemIndex) => itemIndex === index
          ? { ...item, url: "", file: presentationFile, name: presentationFile.name, mimeType: presentationFile.type }
          : item),
      }));
    } catch (readError) {
      setMediaFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة ملف العرض." });
      event.target.value = "";
    } finally {
      setIsReadingFiles(false);
    }
  }

  function removeAttachedImage(index) {
    updateAttachmentDraft((current) => ({
      images: current.images.filter((_, imageIndex) => imageIndex !== index),
    }));
  }

  function removeAttachedPresentation(index) {
    updateAttachmentDraft((current) => ({
      presentations: current.presentations.filter((_, itemIndex) => itemIndex !== index),
    }));
  }

  async function saveAttachedMedia(event) {
    event.preventDefault();
    setMediaFeedback(null);
    try {
      if (!selectedMediaLesson) throw new Error("اختر درساً من المنهج أولاً.");
      if (isReadingFiles) throw new Error("انتظر حتى يكتمل تجهيز الملفات.");

      const mediaKey = getLessonMediaKey(mediaGrade, mediaSubject, selectedMediaLesson.id);
      const videoUrls = validateUrlInputs(attachedVideoUrls, "الفيديو");
      const worksheetUrls = validateUrlInputs(attachedWorksheetUrls, "ورقة العمل");
      const externalGameUrls = validateUrlInputs(attachedExternalGameUrls, "اللعبة الخارجية");
      const uploadedVideoUrl = attachedVideoFile
        ? (isSupabaseConfigured
          ? await uploadLessonAsset(mediaKey, attachedVideoFile.name, attachedVideoFile.dataUrl)
          : attachedVideoFile.dataUrl)
        : "";
      const uploadedWorksheetUrl = attachedWorksheetFile
        ? (isSupabaseConfigured
          ? await uploadLessonAsset(mediaKey, attachedWorksheetFile.name, attachedWorksheetFile.dataUrl)
          : attachedWorksheetFile.dataUrl)
        : "";
      const videoUrl = uploadedVideoUrl || videoUrls[0] || "";
      const worksheetPdfUrl = uploadedWorksheetUrl || worksheetUrls[0] || "";
      const externalGameUrl = externalGameUrls[0] || "";
      const gameFileUrl = attachedGameFile
        ? (isSupabaseConfigured
          ? await uploadLessonAsset(mediaKey, attachedGameFile.name, attachedGameFile.dataUrl)
          : attachedGameFile.dataUrl)
        : validateGameFileUrl(attachedGameFileUrl);
      const savedPresentations = await Promise.all(attachedPresentations
        .filter((item) => item.file?.dataUrl || item.url)
        .map(async (item) => ({
          url: item.file
            ? (isSupabaseConfigured
              ? await uploadLessonAsset(mediaKey, item.file.name, item.file.dataUrl)
              : item.file.dataUrl)
            : validatePresentationUrl(item.url),
          name: item.file?.name || item.name || "",
          mimeType: item.file?.type || item.mimeType || "",
        })));
      const savedImages = await Promise.all(attachedImages
        .filter((image) => image.dataUrl || image.url)
        .map(async (image) => {
          const url = isSupabaseConfigured && image.dataUrl
            ? await uploadLessonAsset(mediaKey, image.name, image.dataUrl)
            : image.dataUrl || image.url;
          return {
            ...image,
            ...(isSupabaseConfigured && image.dataUrl ? { dataUrl: "", size: 0 } : {}),
            url,
          };
        }));
      const presentationUrls = savedPresentations.map((item) => item.url);
      const presentationUrl = presentationUrls[0] || "";
      const presentationFileNames = savedPresentations.map((item) => item.name);
      const presentationMimeTypes = savedPresentations.map((item) => item.mimeType);
      const mediaEntry = {
        externalGameUrls,
        externalGameUrl,
        gameFileUrl,
        gameFileName: attachedGameFile?.name || attachedGameFileName,
        imageUrls: savedImages.map((image) => image.url),
        presentationUrls,
        presentationUrl,
        presentationFileNames,
        presentationFileName: presentationFileNames[0] || "",
        presentationMimeTypes,
        presentationMimeType: presentationMimeTypes[0] || "",
        videoUrls,
        videoUrl,
        worksheetUrls,
        worksheetPdfUrl,
      };

      const hasMedia = externalGameUrls.length
        || gameFileUrl
        || presentationUrls.length
        || videoUrls.length
        || worksheetUrls.length
        || uploadedVideoUrl
        || uploadedWorksheetUrl
        || mediaEntry.imageUrls.length;
      await saveLessonMediaEntry(mediaKey, mediaGrade, mediaSubject, hasMedia ? mediaEntry : null);
      updateAttachmentDraft({
        gameFile: null,
        gameFileUrl,
        gameFileName: attachedGameFile?.name || attachedGameFileName,
        images: savedImages,
        ...(isSupabaseConfigured ? {
          presentations: savedPresentations.map((item, index) => ({
            ...makeEmptyPresentationDraft(`${mediaKey}-presentation-${index}`),
            ...item,
          })),
        } : {}),
      });
      if (attachedGameInputRef.current) attachedGameInputRef.current.value = "";
      setMediaFeedback({
        type: "success",
        text: `تم حفظ الوسائط ${isSupabaseConfigured ? "في Supabase" : "محلياً"} لدرس «${selectedMediaLesson.title}».`,
      });
    } catch (saveError) {
      setMediaFeedback({
        type: "error",
        text: saveError instanceof Error ? saveError.message : saveError?.message || "تعذر حفظ الوسائط.",
      });
    }
  }

  async function handleVideoFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    if (!file.type.startsWith("video/")) {
      setFeedback({ type: "error", text: "اختر ملف فيديو بصيغة يدعمها المتصفح." });
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES || mediaSize(null, worksheetAsset, imageAssets, gameAsset, presentationItems) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setFeedback({ type: "error", text: "الملفات المحلية محدودة الحجم؛ اختر فيديو أصغر من 1MB أو استخدم رابط فيديو." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      setVideoAsset({ name: file.name, size: file.size, type: file.type, dataUrl: await readFileAsDataUrl(file) });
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
    if (file.size > MAX_FILE_BYTES || mediaSize(videoAsset, null, imageAssets, gameAsset, presentationItems) + file.size > MAX_LESSON_ASSETS_BYTES) {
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

  async function handleImageFile(event, index) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    const acceptedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!acceptedImageTypes.includes(file.type)) {
      setFeedback({ type: "error", text: "استخدم صور PNG أو JPEG أو WebP أو GIF." });
      event.target.value = "";
      return;
    }
    const otherImages = imageAssets.filter((_, imageIndex) => imageIndex !== index);
    if (file.size > MAX_FILE_BYTES
      || mediaSize(videoAsset, worksheetAsset, otherImages, gameAsset, presentationItems) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setFeedback({ type: "error", text: "كل ملف يجب أن يكون أصغر من 1MB، ومجموع ملفات الدرس لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      const asset = {
        id: imageAssets[index]?.id || createRecordId(),
        name: file.name,
        size: file.size,
        type: file.type,
        dataUrl: await readFileAsDataUrl(file),
      };
      setImageAssets((current) => current.map((image, imageIndex) => imageIndex === index ? asset : image));
    } catch (readError) {
      setFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة الصورة." });
    } finally {
      setIsReadingFiles(false);
    }
  }

  async function handleGameFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    if (mediaSize(videoAsset, worksheetAsset, imageAssets, undefined, presentationItems) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setFeedback({ type: "error", text: "يجب أن يكون ملف اللعبة أصغر من 1MB، ومجموع ملفات الدرس لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      const selectedGameFile = await readHtmlGameAsset(file);
      setGameAsset(selectedGameFile);
      setGameFileUrl("");
      setGameFileName(selectedGameFile.name);
    } catch (readError) {
      setFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة ملف اللعبة." });
      event.target.value = "";
    } finally {
      setIsReadingFiles(false);
    }
  }

  function selectGameFile(event) {
    const selected = uploadedGameOptions.find((option) => option.id === event.target.value);
    setGameAsset(null);
    setGameFileUrl(selected?.url || "");
    setGameFileName(selected?.name || "");
    if (gameInputRef.current) gameInputRef.current.value = "";
  }

  async function handlePresentationFile(event, index) {
    const file = event.target.files?.[0];
    if (!file) return;
    setFeedback(null);
    const otherPresentations = presentationItems.filter((_, itemIndex) => itemIndex !== index);
    if (mediaSize(videoAsset, worksheetAsset, imageAssets, gameAsset, otherPresentations) + file.size > MAX_LESSON_ASSETS_BYTES) {
      setFeedback({ type: "error", text: "يجب أن يكون ملف العرض أصغر من 1MB، ومجموع ملفات الدرس لا يتجاوز 1.5MB." });
      event.target.value = "";
      return;
    }
    setIsReadingFiles(true);
    try {
      const selectedPresentation = await readPresentationAsset(file);
      setPresentationItems((current) => current.map((item, itemIndex) => itemIndex === index
        ? { ...item, url: "", file: selectedPresentation, name: selectedPresentation.name, mimeType: selectedPresentation.type }
        : item));
    } catch (readError) {
      setFeedback({ type: "error", text: readError instanceof Error ? readError.message : "تعذرت قراءة ملف العرض." });
      event.target.value = "";
    } finally {
      setIsReadingFiles(false);
    }
  }

  function resetForm() {
    formRef.current?.reset();
    setTitle("");
    setObjectivesText("");
    setVideoUrls([""]);
    setWorksheetUrls([""]);
    setVideoAsset(null);
    setWorksheetAsset(null);
    setImageAssets([makeEmptyImageDraft()]);
    setGameAsset(null);
    setGameFileUrl("");
    setGameFileName("");
    setPresentationItems([makeEmptyPresentationDraft()]);
    setGameType("counting");
    setExternalGameUrls([""]);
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
    if (gameInputRef.current) gameInputRef.current.value = "";
  }

  function startEditing(lesson) {
    const game = lesson.game;
    const startScene = game.scenes?.find((scene) => scene.id === game.startSceneId) || game.scenes?.[0];
    setEditingId(lesson.id);
    setGrade(lesson.grade);
    setSubject(lesson.subject);
    setTitle(lesson.title);
    setObjectivesText((lesson.objectives || []).join("\n"));
    setVideoUrls(getUrlInputs(lesson.videoUrls, lesson.video?.url || ""));
    setWorksheetUrls(getUrlInputs(lesson.worksheetUrls, lesson.worksheet?.url || ""));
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
    const savedImages = (lesson.images || []).map((image, index) => ({
      id: `${lesson.id}-image-${index}`,
      name: image.name || "image",
      size: getStoredAssetSize(image),
      type: image.mimeType || "image/png",
      dataUrl: image.dataUrl,
      url: image.url,
    }));
    setImageAssets(savedImages.length ? savedImages : [makeEmptyImageDraft(`${lesson.id}-image-new`)]);
    setGameAsset(null);
    setGameFileUrl(lesson.gameFileUrl || "");
    setGameFileName(lesson.gameFileName || "");
    setPresentationItems(makePresentationDrafts(
      lesson.presentationUrls,
      lesson.presentationUrl || "",
      lesson.presentationFileNames || [],
      lesson.presentationMimeTypes || [],
      lesson.presentationFileName || "",
      lesson.presentationMimeType || "",
      `${lesson.id}-presentation`,
    ));
    setGameType(lesson.gameType);
    setExternalGameUrls(getUrlInputs(lesson.externalGameUrls, lesson.externalGameUrl || ""));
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

  async function saveLesson(event) {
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
      const videoHrefs = validateUrlInputs(videoUrls, "الفيديو");
      const worksheetHrefs = validateUrlInputs(worksheetUrls, "ورقة العمل");
      const externalGameHrefs = validateUrlInputs(externalGameUrls, "اللعبة الخارجية");
      const videoHref = videoHrefs[0] || "";
      const worksheetHref = worksheetHrefs[0] || "";
      const externalGameHref = externalGameHrefs[0] || "";
      const existingLesson = lessons.find((item) => item.id === editingId);
      if (editingId && !existingLesson) throw new Error("تعذر العثور على الدرس المطلوب تعديله.");
      const id = editingId || getLocalId();
      const uploadedGameFileUrl = gameAsset && isSupabaseConfigured
        ? await uploadLessonAsset(id, gameAsset.name, gameAsset.dataUrl)
        : gameAsset?.dataUrl || validateGameFileUrl(gameFileUrl);
      const savedPresentations = await Promise.all(presentationItems
        .filter((item) => item.file?.dataUrl || item.url)
        .map(async (item) => ({
          url: item.file
            ? (isSupabaseConfigured
              ? await uploadLessonAsset(id, item.file.name, item.file.dataUrl)
              : item.file.dataUrl)
            : validatePresentationUrl(item.url),
          name: item.file?.name || item.name || "",
          mimeType: item.file?.type || item.mimeType || "",
        })));
      const presentationUrls = savedPresentations.map((item) => item.url);
      const presentationFileNames = savedPresentations.map((item) => item.name);
      const presentationMimeTypes = savedPresentations.map((item) => item.mimeType);
      const uploadedVideoUrl = videoAsset && isSupabaseConfigured
        ? await uploadLessonAsset(id, videoAsset.name, videoAsset.dataUrl)
        : "";
      const uploadedWorksheetUrl = worksheetAsset && isSupabaseConfigured
        ? await uploadLessonAsset(id, worksheetAsset.name, worksheetAsset.dataUrl)
        : "";
      const uploadedImages = await Promise.all(imageAssets
        .filter((image) => image.dataUrl || image.url)
        .map(async (image) => ({
        ...image,
        url: image.dataUrl && isSupabaseConfigured
          ? await uploadLessonAsset(id, image.name, image.dataUrl)
          : image.url,
        })));
      const lesson = {
        id,
        grade: Number(grade),
        subject,
        title: title.trim(),
        objectives,
        video: videoAsset
          ? isSupabaseConfigured
            ? { title: title.trim(), type: "external", url: uploadedVideoUrl }
            : {
              title: title.trim(),
              type: "uploaded",
              fileName: videoAsset.name,
              size: videoAsset.size,
              mimeType: videoAsset.type,
              dataUrl: videoAsset.dataUrl,
            }
          : videoHref
            ? { title: title.trim(), type: "external", url: videoHref }
            : existingLesson?.video?.url ? undefined : existingLesson?.video,
        worksheet: worksheetAsset
          ? isSupabaseConfigured
            ? { title: `ورقة عمل: ${title.trim()}`, printable: true, url: uploadedWorksheetUrl }
            : {
              title: `ورقة عمل: ${title.trim()}`,
              printable: true,
              fileName: worksheetAsset.name,
              size: worksheetAsset.size,
              dataUrl: worksheetAsset.dataUrl,
            }
          : worksheetHref
            ? { title: `ورقة عمل: ${title.trim()}`, printable: true, url: worksheetHref }
            : existingLesson?.worksheet?.url ? { title: `ورقة عمل: ${title.trim()}`, printable: true } : existingLesson?.worksheet
              || { title: `ورقة عمل: ${title.trim()}`, printable: true },
        images: uploadedImages.map(({ name, size, dataUrl, url }) => ({
          name,
          alt: name,
          size,
          ...(isSupabaseConfigured && dataUrl ? { url } : { dataUrl, url }),
        })),
        imageUrls: uploadedImages.map((image) => image.url || image.dataUrl),
        externalGameUrl: externalGameHref,
        externalGameUrls: externalGameHrefs,
        videoUrls: videoHrefs,
        worksheetUrls: worksheetHrefs,
        gameFileUrl: uploadedGameFileUrl,
        gameFileName: gameAsset?.name || gameFileName,
        presentationUrls,
        presentationUrl: presentationUrls[0] || "",
        presentationFileNames,
        presentationFileName: presentationFileNames[0] || "",
        presentationMimeTypes,
        presentationMimeType: presentationMimeTypes[0] || "",
        gameType,
        game,
        assessment: [],
        createdAt: existingLesson?.createdAt || new Date().toISOString(),
      };
      await saveCustomLesson(lesson, !editingId);
      setFeedback({
        type: "success",
        text: editingId
          ? `تم تحديث الدرس ${isSupabaseConfigured ? "في Supabase" : "محلياً"}.`
          : `تم حفظ الدرس ${isSupabaseConfigured ? "في Supabase" : "محلياً"}، وسيظهر في قائمة دروس الصف والمادة.`,
      });
      resetForm();
      setEditingId(null);
    } catch (saveError) {
      setFeedback({
        type: "error",
        text: saveError instanceof Error ? saveError.message : saveError?.message || "تعذر حفظ الدرس.",
      });
    }
  }

  async function deleteLesson(id) {
    try {
      await removeCustomLesson(id);
      if (id === editingId) cancelEditing();
      setFeedback({ type: "success", text: `تم حذف الدرس ${isSupabaseConfigured ? "من Supabase" : "من هذا المتصفح"}.` });
    } catch (deleteError) {
      setFeedback({
        type: "error",
        text: deleteError instanceof Error ? deleteError.message : deleteError?.message || "تعذر حذف الدرس.",
      });
    }
  }

  const selectedAssetSize = mediaSize(videoAsset, worksheetAsset, imageAssets, gameAsset, presentationItems);
  const selectedAttachmentSize = mediaSize(attachedVideoFile, attachedWorksheetFile, attachedImages, attachedGameFile, attachedPresentations);

  return (
    <main className="admin-shell" dir="rtl">
      <header className="admin-heading">
        <div>
          <p className="eyebrow">إدارة المحتوى · {isSupabaseConfigured ? "Supabase" : "تخزين محلي"}</p>
          <h1>لوحة تحكم الدروس</h1>
          <p>أرفق وسائط بدروس المنهج أو أضف درساً جديداً.</p>
        </div>
        <span className="admin-local-badge">{isSupabaseConfigured ? "Supabase" : "محلي فقط"}</span>
      </header>

      <div className="admin-notice" role="note">
        {isSupabaseConfigured
          ? "تُرفع الملفات إلى مخزن lesson-assets في Supabase."
          : "لا تُرفع الملفات إلى خادم؛ تحفظ في تخزين المتصفح."}{" "}
        الحد الأقصى للملف 1MB ولمجموع ملفات الدرس 1.5MB.
        استخدم رابط فيديو خارجي للفيديوهات الكبيرة، وتجنب الملفات الخاصة على جهاز مشترك.
      </div>

      <form className="admin-form admin-media-form" onSubmit={saveAttachedMedia}>
        <section className="admin-form-section">
          <h2>إرفاق وسائط بدرس من المنهج</h2>
          <p className="admin-form-help">اختر درساً ثابتاً لإضافة الوسائط إليه دون إنشاء نسخة جديدة أو تعديل ملفات المنهج.</p>
          {mediaStorageError && <p className="admin-feedback is-error" role="alert">{mediaStorageError}</p>}
          {mediaFeedback && <p className={`admin-feedback is-${mediaFeedback.type}`} role="status">{mediaFeedback.text}</p>}

          <div className="admin-fields-grid">
            <label>
              الصف
              <select
                aria-label="صف الدرس الموجود"
                value={mediaGrade}
                onChange={(event) => {
                  const nextGrade = Number(event.target.value);
                  setMediaGrade(nextGrade);
                  setSelectedMediaLessonId(getCurriculumLessons(nextGrade, mediaSubject)[0]?.id || "");
                  setAttachmentDraft(null);
                  clearAttachedFileInputs();
                  setMediaFeedback(null);
                }}
                disabled={isReadingFiles}
              >
                {mediaGrades.map((gradeOption) => (
                  <option key={gradeOption} value={gradeOption}>الصف {gradeOptions.find((option) => option.value === gradeOption)?.label}</option>
                ))}
              </select>
            </label>
            <label>
              المادة
              <select
                aria-label="مادة الدرس الموجود"
                value={mediaSubject}
                onChange={(event) => {
                  const nextSubject = event.target.value;
                  const nextGrade = getAvailableGrades(nextSubject)[0] || 1;
                  setMediaSubject(nextSubject);
                  setMediaGrade(nextGrade);
                  setSelectedMediaLessonId(getCurriculumLessons(nextGrade, nextSubject)[0]?.id || "");
                  setAttachmentDraft(null);
                  clearAttachedFileInputs();
                  setMediaFeedback(null);
                }}
                disabled={isReadingFiles}
              >
                {subjectOptions.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="admin-field-wide">
              اختر درساً موجوداً
              <select
                aria-label="اختر درساً موجوداً"
                value={selectedMediaLessonId}
                onChange={(event) => {
                  setSelectedMediaLessonId(event.target.value);
                  setAttachmentDraft(null);
                  clearAttachedFileInputs();
                  setMediaFeedback(null);
                }}
                disabled={!curriculumLessons.length || !mediaStorageLoaded || isReadingFiles}
              >
                {curriculumLessons.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>{lesson.title} · {lesson.unitTitle}</option>
                ))}
              </select>
            </label>
          </div>

          {selectedMediaLesson && (
            <div className="admin-selected-lesson">
              <h3>{selectedMediaLesson.title}</h3>
              <ul>
                {(selectedMediaLesson.objectives || []).map((objective) => <li key={objective}>{objective}</li>)}
              </ul>
            </div>
          )}

          <div className="admin-fields-grid admin-attachment-fields">
            <MultipleUrlField
              label="روابط الألعاب التفاعلية HTTPS (اختياري)"
              values={attachedExternalGameUrls}
              onChange={(values) => updateAttachmentDraft({ externalGameUrls: values })}
              placeholder="https://wordwall.net/embed/..."
            />
            <label className="admin-field-wide">
              اختيار لعبة HTML مرفوعة
              <select
                value={uploadedGameOptions.find((option) => option.url === attachedGameFileUrl)?.id || ""}
                onChange={selectAttachedGameFile}
                disabled={isReadingFiles}
              >
                <option value="">لا توجد لعبة HTML محددة</option>
                {uploadedGameOptions.map((option) => (
                  <option key={option.id} value={option.id}>{option.name}</option>
                ))}
              </select>
            </label>
            <label>
              أو ارفع لعبة HTML (حتى 1MB)
              <input
                ref={attachedGameInputRef}
                type="file"
                accept=".html,.htm,text/html"
                onChange={handleAttachedGameFile}
                disabled={isReadingFiles}
              />
              {(attachedGameFile || attachedGameFileUrl) && (
                <small>اللعبة المرتبطة: {attachedGameFile?.name || attachedGameFileName || "لعبة HTML"}</small>
              )}
            </label>
            <div className="admin-field-wide admin-media-list">
              <span>العروض التقديمية (PDF أو PowerPoint)</span>
              {attachedPresentations.map((item, index) => (
                <div className="admin-media-row" key={item.id}>
                  <label>
                    رابط العرض {index + 1} (HTTPS)
                    <input
                      type="url"
                      value={item.url}
                      onChange={(event) => {
                        const url = event.target.value;
                        updateAttachmentDraft((current) => ({
                          presentations: current.presentations.map((presentation, itemIndex) => itemIndex === index
                            ? { ...presentation, url, file: null, name: "", mimeType: "" }
                            : presentation),
                        }));
                      }}
                      placeholder="https://example.com/presentation.pdf"
                    />
                  </label>
                  <label>
                    أو ارفع PDF أو PowerPoint (حتى 1MB)
                    <input
                      key={`${item.id}-${item.file?.name || "empty"}`}
                      type="file"
                      accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      onChange={(event) => handleAttachedPresentationFile(event, index)}
                      disabled={isReadingFiles}
                    />
                    {item.file && <small>جاهز: {item.file.name}</small>}
                    {!item.file && item.url && <small>مرتبط: {item.name || "عرض تقديمي"}</small>}
                  </label>
                  <button
                    type="button"
                    className="admin-delete-button"
                    onClick={() => removeAttachedPresentation(index)}
                  >
                    حذف العرض
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="secondary-button admin-add-link"
                onClick={() => updateAttachmentDraft((current) => ({
                  presentations: [...current.presentations, makeEmptyPresentationDraft()],
                }))}
              >
                إضافة عرض تقديمي آخر
              </button>
            </div>
            <MultipleUrlField
              label="روابط الفيديو HTTPS أو YouTube"
              values={attachedVideoUrls}
              onChange={(values) => updateAttachmentDraft({ videoUrls: values })}
              placeholder="https://youtu.be/..."
            />
            <label>
              أو اختر ملف فيديو (حتى 1MB)
              <input
                ref={attachedVideoInputRef}
                type="file"
                accept="video/*"
                onChange={handleAttachedVideoFile}
              />
              {attachedVideoFile && <small>ملف مرتبط: {attachedVideoFile.name}</small>}
            </label>
            <MultipleUrlField
              label="روابط أوراق العمل PDF HTTPS (اختياري)"
              values={attachedWorksheetUrls}
              onChange={(values) => updateAttachmentDraft({ worksheetUrls: values })}
              placeholder="https://example.com/worksheet.pdf"
            />
            <label>
              أو اختر ورقة عمل PDF (حتى 1MB)
              <input
                ref={attachedWorksheetInputRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleAttachedWorksheetFile}
              />
              {attachedWorksheetFile && <small>ملف مرتبط: {attachedWorksheetFile.name}</small>}
            </label>
            <div className="admin-field-wide admin-media-list">
              <span>صور الدرس</span>
              {attachedImages.map((image, index) => (
                <div className="admin-image-row" key={image.id}>
                  <label>
                    صورة {index + 1} (حتى 1MB)
                    <input
                      key={`${image.id}-${image.name || "empty"}`}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(event) => handleAttachedImageFile(event, index)}
                      disabled={isReadingFiles}
                    />
                    {image.name && <small>{image.name}</small>}
                    {!image.name && image.url && <small>صورة مرفقة</small>}
                  </label>
                  <button type="button" className="admin-delete-button" onClick={() => removeAttachedImage(index)}>حذف الصورة</button>
                </div>
              ))}
              <button
                type="button"
                className="secondary-button admin-add-link"
                onClick={() => updateAttachmentDraft((current) => ({
                  images: [...current.images, makeEmptyImageDraft()],
                }))}
              >
                إضافة صورة أخرى
              </button>
            </div>
          </div>

          {(attachedVideoFile || attachedVideoUrls.some(Boolean)) && (
            <button
              type="button"
              className="admin-delete-button admin-clear-attachment"
              onClick={() => {
                updateAttachmentDraft({ videoFile: null, videoUrls: [""] });
                if (attachedVideoInputRef.current) attachedVideoInputRef.current.value = "";
              }}
            >
              إزالة الفيديو المرتبط
            </button>
          )}
          {(attachedWorksheetFile || attachedWorksheetUrls.some(Boolean)) && (
            <button
              type="button"
              className="admin-delete-button admin-clear-attachment"
              onClick={() => {
                updateAttachmentDraft({ worksheetFile: null, worksheetUrls: [""] });
                if (attachedWorksheetInputRef.current) attachedWorksheetInputRef.current.value = "";
              }}
            >
              إزالة ورقة العمل المرتبطة
            </button>
          )}
          {attachedExternalGameUrls.some(Boolean) && (
            <button
              type="button"
              className="admin-delete-button admin-clear-attachment"
              onClick={() => updateAttachmentDraft({ externalGameUrls: [""] })}
            >
              إزالة رابط اللعبة الخارجية
            </button>
          )}
          {(attachedGameFile || attachedGameFileUrl) && (
            <button
              type="button"
              className="admin-delete-button admin-clear-attachment"
              onClick={() => {
                updateAttachmentDraft({ gameFile: null, gameFileUrl: "", gameFileName: "" });
                if (attachedGameInputRef.current) attachedGameInputRef.current.value = "";
              }}
            >
              إزالة لعبة HTML المرتبطة
            </button>
          )}
          <p className="admin-file-meter">حجم الملفات المرتبطة: {formatSize(selectedAttachmentSize)} من {formatSize(MAX_LESSON_ASSETS_BYTES)}</p>
          <button type="submit" className="primary-button admin-submit" disabled={!selectedMediaLesson || isReadingFiles || !mediaStorageLoaded || Boolean(mediaStorageError)}>
            حفظ وسائط الدرس المحدد
          </button>
        </section>
      </form>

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
            <MultipleUrlField
              label="روابط الفيديو HTTPS أو YouTube"
              values={videoUrls}
              onChange={setVideoUrls}
              placeholder="https://youtu.be/..."
            />
            <label>
              أو اختر ملف فيديو (حتى 1MB)
              <input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoFile} />
              {videoAsset && <small>جاهز: {videoAsset.name}</small>}
            </label>
            <MultipleUrlField
              label="روابط أوراق العمل PDF HTTPS (اختياري)"
              values={worksheetUrls}
              onChange={setWorksheetUrls}
              placeholder="https://example.com/worksheet.pdf"
            />
            <label>
              ورقة عمل PDF (حتى 1MB)
              <input ref={worksheetInputRef} type="file" accept="application/pdf,.pdf" onChange={handleWorksheetFile} />
              {worksheetAsset && <small>جاهز: {worksheetAsset.name}</small>}
            </label>
            <div className="admin-field-wide admin-media-list">
              <span>صور الدرس</span>
              {imageAssets.map((image, index) => (
                <div className="admin-image-row" key={image.id}>
                  <label>
                    صورة {index + 1} (حتى 1MB)
                    <input
                      key={`${image.id}-${image.name || "empty"}`}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(event) => handleImageFile(event, index)}
                      disabled={isReadingFiles}
                    />
                    {image.name && <small>{image.name}</small>}
                    {!image.name && image.url && <small>صورة مرفقة</small>}
                  </label>
                  <button
                    type="button"
                    className="admin-delete-button"
                    onClick={() => setImageAssets((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                  >
                    حذف الصورة
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="secondary-button admin-add-link"
                onClick={() => setImageAssets((current) => [...current, makeEmptyImageDraft()])}
              >
                إضافة صورة أخرى
              </button>
            </div>
            <label className="admin-field-wide">
              اختيار لعبة HTML مرفوعة
              <select
                value={uploadedGameOptions.find((option) => option.url === gameFileUrl)?.id || ""}
                onChange={selectGameFile}
                disabled={isReadingFiles}
              >
                <option value="">لا توجد لعبة HTML محددة</option>
                {uploadedGameOptions.map((option) => (
                  <option key={option.id} value={option.id}>{option.name}</option>
                ))}
              </select>
            </label>
            <label>
              أو ارفع لعبة HTML (حتى 1MB)
              <input
                ref={gameInputRef}
                type="file"
                accept=".html,.htm,text/html"
                onChange={handleGameFile}
                disabled={isReadingFiles}
              />
              {(gameAsset || gameFileUrl) && (
                <small>اللعبة المرتبطة: {gameAsset?.name || gameFileName || "لعبة HTML"}</small>
              )}
            </label>
            {(gameAsset || gameFileUrl) && (
              <button
                type="button"
                className="admin-delete-button admin-clear-attachment"
                onClick={() => {
                  setGameAsset(null);
                  setGameFileUrl("");
                  setGameFileName("");
                  if (gameInputRef.current) gameInputRef.current.value = "";
                }}
              >
                إزالة لعبة HTML
              </button>
            )}
            <div className="admin-field-wide admin-media-list">
              <span>العروض التقديمية (PDF أو PowerPoint)</span>
              {presentationItems.map((item, index) => (
                <div className="admin-media-row" key={item.id}>
                  <label>
                    رابط العرض {index + 1} (HTTPS)
                    <input
                      type="url"
                      value={item.url}
                      onChange={(event) => {
                        const url = event.target.value;
                        setPresentationItems((current) => current.map((presentation, itemIndex) => itemIndex === index
                          ? { ...presentation, url, file: null, name: "", mimeType: "" }
                          : presentation));
                      }}
                      placeholder="https://example.com/presentation.pdf"
                    />
                  </label>
                  <label>
                    أو ارفع PDF أو PowerPoint (حتى 1MB)
                    <input
                      key={`${item.id}-${item.file?.name || "empty"}`}
                      type="file"
                      accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                      onChange={(event) => handlePresentationFile(event, index)}
                      disabled={isReadingFiles}
                    />
                    {item.file && <small>جاهز: {item.file.name}</small>}
                    {!item.file && item.url && <small>مرتبط: {item.name || "عرض تقديمي"}</small>}
                  </label>
                  <button
                    type="button"
                    className="admin-delete-button"
                    onClick={() => setPresentationItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                  >
                    حذف العرض
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="secondary-button admin-add-link"
                onClick={() => setPresentationItems((current) => [...current, makeEmptyPresentationDraft()])}
              >
                إضافة عرض تقديمي آخر
              </button>
            </div>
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
            <MultipleUrlField
              label="روابط ألعاب تفاعلية HTTPS (اختياري)"
              values={externalGameUrls}
              onChange={setExternalGameUrls}
              placeholder="https://wordwall.net/embed/..."
            />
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
          <span>{isSupabaseConfigured ? "تُحفظ في Supabase" : "تُحفظ على هذا المتصفح فقط"}</span>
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
                      {[
                        lesson.gameFileUrl && "لعبة HTML",
                        lesson.video && "فيديو",
                        lesson.worksheet?.dataUrl && "PDF",
                        lesson.images?.length && `${lesson.images.length} صور`,
                      ].filter(Boolean).join("، ") || "لا يوجد"}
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
