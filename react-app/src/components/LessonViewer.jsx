import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import GameEngine from "./GameEngine.jsx";
import WarmupSection from "./WarmupSection.jsx";
import OrchardMultiplesGame from "./OrchardMultiplesGame.jsx";
import EvenNumbersArcade from "./EvenNumbersArcade.jsx";
import DivisibilityThreeMazeGame from "./DivisibilityThreeMazeGame.jsx";
import {
  DivisibilityFiveSortingGame,
  DivisibilityReviewDetectiveGame,
  DivisibilitySixCircuitGame,
} from "./DivisibilityUnitGames.jsx";
import GradeFourMathArcade from "./GradeFourMathArcade.jsx";
import GradeFourUnitOneArcade from "./GradeFourUnitOneArcade.jsx";
import GradeFourUnitTwoArcade from "./GradeFourUnitTwoArcade.jsx";
import GradeFourSquarePuzzle from "./GradeFourSquarePuzzle.jsx";
import GradeFourJerusalemArcade from "./GradeFourJerusalemArcade.jsx";
import GradeFourSubjectArcade from "./GradeFourSubjectArcade.jsx";
import { gradeFourSubjectArcadeLessons } from "./gradeFourSubjectArcadeLessons.js";
import {
  curriculaBySubject,
  getAvailableGrades,
  getCurriculum,
  getGradeLabel,
  getSubjectLabel,
  getUnits,
} from "../curricula.js";
import { useCustomLessons } from "../customLessons.js";
import { getLessonMediaKey, useLessonMedia } from "../lessonMedia.js";
import "./LessonExperience.css";
const sections = [
  { id: "warmup", label: "التهيئة" },
  { id: "objectives", label: "الأهداف" },
  { id: "video", label: "الفيديو" },
  { id: "game", label: "اللعبة التفاعلية" },
  { id: "new-game", label: "مغامرة البستان" },
  { id: "arcade-game", label: "لعبة أركيد" },
  { id: "external-game", label: "اللعبة الخارجية" },
  { id: "presentation", label: "عرض تقديمي" },
  { id: "assessment", label: "تحقق" },
  { id: "worksheet", label: "الورقة" },
];
const arabicDigits = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };
const normalize = (value) => String(value ?? "").replace(/[٠-٩]/g, (digit) => arabicDigits[digit]).trim();

function SectionTabIcon({ sectionId }) {
  const commonProps = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  switch (sectionId) {
    case "warmup":
      return <svg viewBox="0 0 24 24" {...commonProps}><rect x="3" y="5" width="13" height="14" rx="3" /><path d="m16 10 5-3v10l-5-3z" /></svg>;
    case "objectives":
      return <svg viewBox="0 0 24 24" {...commonProps}><circle cx="11" cy="12" r="8" /><circle cx="11" cy="12" r="4" /><path d="m14 14 6 6m-2-6 2 2" /></svg>;
    case "video":
      return <svg viewBox="0 0 24 24" {...commonProps}><rect x="3" y="4" width="18" height="14" rx="3" /><path d="m10 8 5 3-5 3zM8 21h8m-4-3v3" /></svg>;
    case "game":
      return <svg viewBox="0 0 24 24" {...commonProps}><path d="M7 9h10a4 4 0 0 1 3.8 5.2l-.7 2.3a2 2 0 0 1-3.2.9L14 15h-4l-2.9 2.4a2 2 0 0 1-3.2-.9l-.7-2.3A4 4 0 0 1 7 9Z" /><path d="M8 11v4m-2-2h4m6-1h.01M18 14h.01" /></svg>;
    case "new-game":
      return <svg viewBox="0 0 24 24" {...commonProps}><path d="M20 4c-8.5.2-14 3.8-14 10a5 5 0 0 0 8 4c3.4-2.5 5.5-7.5 6-14Z" /><path d="M5 20c3.2-4.1 6.2-7.1 11-10" /></svg>;
    case "arcade-game":
      return <svg viewBox="0 0 24 24" {...commonProps}><path d="M8 3h8l2 4v14H6V7l2-4Z" /><path d="M9 12h6m-5 4h.01m4-.01h.01" /></svg>;
    case "external-game":
      return <svg viewBox="0 0 24 24" {...commonProps}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
    case "presentation":
      return <svg viewBox="0 0 24 24" {...commonProps}><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8m-4-4v4m-5-5v-4h3v4m2 0V9h3v7m2 0v-2h2" /></svg>;
    case "assessment":
      return <svg viewBox="0 0 24 24" {...commonProps}><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" /><path d="m9 12 2 2 4-4" /></svg>;
    case "worksheet":
      return <svg viewBox="0 0 24 24" {...commonProps}><path d="M6 3h8l5 5v13H6z" /><path d="M14 3v5h5m-9 4h5m-5 4h5m-5 4h3" /></svg>;
    default:
      return null;
  }
}

function getLessons(curriculum) {
  if (!curriculum) return [];
  return getUnits(curriculum).flatMap((unit) =>
    unit.lessons.map((lesson) => ({ ...lesson, unitTitle: unit.title, unitId: unit.id })),
  );
}

function getSafeExternalUrl(value) {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function getSafeExternalUrls(...values) {
  const urls = values.flatMap((value) => (
    Array.isArray(value) ? value : [value]
  )).map(getSafeExternalUrl).filter(Boolean);
  return [...new Set(urls)];
}

function getSafeGameFileUrl(value) {
  if (typeof value !== "string") return "";
  if (/^data:text\/html;base64,[a-z0-9+/=]+$/i.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && !url.username
      && !url.password
      && /\.html?$/i.test(url.pathname)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function getSafePresentationUrl(value) {
  if (typeof value !== "string") return "";
  if (
    /^data:application\/pdf;base64,[a-z0-9+/=]+$/i.test(value)
    || /^data:application\/vnd\.(?:ms-powerpoint|openxmlformats-officedocument\.presentationml\.presentation);base64,[a-z0-9+/=]+$/i.test(value)
  ) {
    return value;
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

function getSafePresentationUrls(...values) {
  const urls = values.flatMap((value) => (
    Array.isArray(value) ? value : [value]
  )).map(getSafePresentationUrl).filter(Boolean);
  return [...new Set(urls)];
}

function getYouTubeEmbedUrl(value) {
  const safeUrl = getSafeExternalUrl(value);
  if (!safeUrl) return "";
  const url = new URL(safeUrl);
  if (!["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(url.hostname)) return "";
  const videoId = url.hostname === "youtu.be"
    ? url.pathname.slice(1)
    : url.searchParams.get("v") || url.pathname.match(/^\/(?:embed\/|shorts\/)?([\w-]{11})/)?.[1];
  return videoId && /^[\w-]{11}$/.test(videoId)
    ? `https://www.youtube.com/embed/${videoId}?feature=oembed`
    : "";
}

function getVimeoEmbedUrl(value) {
  const safeUrl = getSafeExternalUrl(value);
  if (!safeUrl) return "";
  const url = new URL(safeUrl);
  if (!["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(url.hostname)) return "";
  const match = url.hostname === "player.vimeo.com"
    ? url.pathname.match(/^\/video\/(\d+)\/?$/)
    : url.pathname.match(/^\/(\d+)(?:\/([A-Za-z0-9]+))?\/?$/);
  const videoId = match?.[1];
  if (!videoId) return "";
  const privacyHash = match?.[2] || url.searchParams.get("h");
  const hashParam = privacyHash && /^[A-Za-z0-9]+$/.test(privacyHash)
    ? `?h=${encodeURIComponent(privacyHash)}`
    : "";
  return `https://player.vimeo.com/video/${videoId}${hashParam}`;
}

function VideoSection({ lesson }) {
  const video = lesson.video;
  const uploadedSource = video?.mimeType?.startsWith("video/")
    && video.dataUrl?.startsWith(`data:${video.mimeType};base64,`)
    ? video.dataUrl
    : "";
  const externalUrls = getSafeExternalUrls(lesson.videoUrls, video?.url);
  const videoOptions = [
    ...(uploadedSource ? [{ url: uploadedSource, label: video?.title || "فيديو مرفوع", uploaded: true }] : []),
    ...externalUrls.map((url, index) => ({ url, label: `فيديو ${index + 1}`, uploaded: false })),
  ];
  const firstPlayableVideo = videoOptions.find((option) => (
    option.uploaded
    || getYouTubeEmbedUrl(option.url)
    || getVimeoEmbedUrl(option.url)
    || /\.(mp4|webm|ogg)(?:$|[?#])/i.test(option.url)
  ));
  const [selectedUrl, setSelectedUrl] = useState(firstPlayableVideo?.url || videoOptions[0]?.url || "");
  const selectedVideo = videoOptions.find((option) => option.url === selectedUrl) || videoOptions[0];
  const selectedSource = selectedVideo?.url || "";
  const selectedUploadedSource = selectedVideo?.uploaded ? selectedSource : "";
  const externalUrl = selectedVideo?.uploaded ? "" : selectedSource;
  const youtubeUrl = getYouTubeEmbedUrl(externalUrl);
  const vimeoUrl = getVimeoEmbedUrl(externalUrl);
  const embeddedVideoUrl = youtubeUrl || vimeoUrl;
  const directVideo = Boolean(externalUrl && /\.(mp4|webm|ogg)(?:$|[?#])/i.test(externalUrl));
  const title = videoOptions.length > 1 ? selectedVideo?.label : video?.title || lesson.title;

  return (
    <div className="video-card">
      {videoOptions.length > 1 && (
        <label className="media-source-selector">
          اختر الفيديو
          <select value={selectedVideo?.url || ""} onChange={(event) => setSelectedUrl(event.target.value)}>
            {videoOptions.map((option) => (
              <option key={option.url} value={option.url}>{option.label}</option>
            ))}
          </select>
        </label>
      )}
      {selectedUploadedSource || directVideo ? (
        <video className="lesson-video" controls preload="metadata" src={selectedUploadedSource || externalUrl}>
          <p>يتعذر تشغيل الفيديو. <a href={selectedUploadedSource || externalUrl}>افتحه في نافذة جديدة.</a></p>
        </video>
      ) : embeddedVideoUrl ? (
        <iframe
          className="lesson-video-embed"
          src={embeddedVideoUrl}
          title={title}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <div className="video-illustration" aria-hidden="true">📺</div>
      )}
      <div className="video-copy">
        <p className="eyebrow">محتوى مرئي</p>
        <h2>{title}</h2>
        {video?.question && <p>{video.question}</p>}
        {embeddedVideoUrl && (
          <a className="media-open-link" href={externalUrl} target="_blank" rel="noopener noreferrer">
            إذا لم يعمل المشغل، افتح الفيديو في نافذة جديدة
          </a>
        )}
        {!selectedUploadedSource && !embeddedVideoUrl && !directVideo && externalUrl && (
          <a className="media-open-link" href={externalUrl} target="_blank" rel="noopener noreferrer">افتح الفيديو في نافذة جديدة</a>
        )}
        {!selectedSource && <span className="video-note">محتوى الفيديو غير متوفر لهذا الدرس حالياً.</span>}
      </div>
    </div>
  );
}

function LessonImages({ images = [] }) {
  const safeImages = images.filter((image) => (
    (typeof image?.dataUrl === "string" && /^data:image\/[a-z0-9.+-]+;base64,/i.test(image.dataUrl))
    || Boolean(getSafeExternalUrl(image?.url))
  ));
  if (!safeImages.length) return null;

  return (
    <div className="lesson-images">
      <h3>صور الدرس</h3>
      <div className="lesson-image-gallery">
        {safeImages.map((image, index) => (
          <figure key={`${image.name || "image"}-${index}`}>
            <img
              src={image.dataUrl || getSafeExternalUrl(image.url)}
              alt={image.alt || image.name || `صورة الدرس ${index + 1}`}
              loading="lazy"
            />
            {image.name && <figcaption>{image.name}</figcaption>}
          </figure>
        ))}
      </div>
    </div>
  );
}

function withStoredMedia(lesson, media = {}) {
  const videoMimeType = media.videoUrl?.match(/^data:(video\/[^;,]+);base64,/i)?.[1];
  const videoUrls = getSafeExternalUrls(media.videoUrls, media.videoUrl, lesson.videoUrls, lesson.video?.url);
  const worksheetDataUrl = media.worksheetPdfUrl?.startsWith("data:application/pdf;base64,")
    ? media.worksheetPdfUrl
    : "";
  const worksheetUrls = getSafeExternalUrls(media.worksheetUrls, media.worksheetPdfUrl, lesson.worksheetUrls, lesson.worksheet?.url);
  const externalGameUrls = getSafeExternalUrls(
    media.externalGameUrls,
    media.externalGameUrl,
    lesson.externalGameUrls,
    lesson.externalGameUrl,
  );
  const storedImages = [
    ...(lesson.images || []),
    ...(lesson.imageUrls || []).filter((url) => typeof url === "string").map((url, index) => (
      typeof url === "string" && url.startsWith("data:")
        ? { name: `صورة الدرس ${index + 1}`, alt: `صورة الدرس ${index + 1}`, dataUrl: url }
        : { name: `صورة الدرس ${index + 1}`, alt: `صورة الدرس ${index + 1}`, url }
    )),
    ...(media.imageUrls || []).filter((url) => typeof url === "string").map((url, index) => (
      typeof url === "string" && url.startsWith("data:")
        ? { name: `صورة مرفقة ${index + 1}`, alt: `صورة الدرس ${index + 1}`, dataUrl: url }
        : { name: `صورة مرفقة ${index + 1}`, alt: `صورة الدرس ${index + 1}`, url }
    )),
  ].filter((image) => image?.dataUrl || image?.url);
  const seenImageSources = new Set();
  const images = storedImages.filter((image) => {
    const source = image.dataUrl || image.url;
    if (seenImageSources.has(source)) return false;
    seenImageSources.add(source);
    return true;
  });
  const presentationRecords = [
    ...getSafePresentationUrls(media.presentationUrls, media.presentationUrl).map((url, index) => ({
      url,
      name: media.presentationFileNames?.[index] || (index === 0 ? media.presentationFileName : "") || "",
      mimeType: media.presentationMimeTypes?.[index] || (index === 0 ? media.presentationMimeType : "") || "",
    })),
    ...getSafePresentationUrls(lesson.presentationUrls, lesson.presentationUrl).map((url, index) => ({
      url,
      name: lesson.presentationFileNames?.[index] || (index === 0 ? lesson.presentationFileName : "") || "",
      mimeType: lesson.presentationMimeTypes?.[index] || (index === 0 ? lesson.presentationMimeType : "") || "",
    })),
  ];
  const seenPresentationUrls = new Set();
  const presentations = presentationRecords.filter((item) => {
    if (seenPresentationUrls.has(item.url)) return false;
    seenPresentationUrls.add(item.url);
    return true;
  });

  return {
    ...lesson,
    externalGameUrls,
    externalGameUrl: externalGameUrls[0] || "",
    gameFileUrl: getSafeGameFileUrl(media.gameFileUrl)
      || getSafeGameFileUrl(lesson.gameFileUrl),
    gameFileName: media.gameFileName || lesson.gameFileName || "",
    presentationUrls: presentations.map((item) => item.url),
    presentationUrl: presentations[0]?.url || "",
    presentationFileNames: presentations.map((item) => item.name),
    presentationFileName: presentations[0]?.name || "",
    presentationMimeTypes: presentations.map((item) => item.mimeType),
    presentationMimeType: presentations[0]?.mimeType || "",
    videoUrls,
    video: videoMimeType
      ? { title: lesson.title, type: "uploaded", mimeType: videoMimeType, dataUrl: media.videoUrl }
      : lesson.video?.dataUrl
        ? lesson.video
        : videoUrls[0]
        ? { title: lesson.title, type: "external", url: videoUrls[0] }
        : lesson.video,
    worksheetUrls,
    worksheet: worksheetDataUrl
      ? { title: `ورقة عمل: ${lesson.title}`, fileName: "worksheet.pdf", dataUrl: worksheetDataUrl }
      : lesson.worksheet?.dataUrl
        ? lesson.worksheet
        : worksheetUrls[0]
        ? { title: `ورقة عمل: ${lesson.title}`, url: worksheetUrls[0] }
        : lesson.worksheet,
    images,
  };
}

function WorksheetSection({ lesson }) {
  const worksheet = lesson.worksheet;
  const dataUrl = typeof worksheet?.dataUrl === "string"
    && worksheet.dataUrl.startsWith("data:application/pdf;base64,")
    ? worksheet.dataUrl
    : "";
  const externalUrls = getSafeExternalUrls(lesson.worksheetUrls, worksheet?.url);
  const worksheetOptions = [
    ...(dataUrl ? [{ url: dataUrl, label: worksheet.fileName || "ورقة العمل المرفقة", download: worksheet.fileName || "worksheet.pdf" }] : []),
    ...externalUrls.map((url, index) => ({ url, label: `ورقة العمل ${index + 1}` })),
  ];
  const preview = worksheetOptions.find((option) => (
    option.url.startsWith("data:") || /\.pdf(?:$|[?#])/i.test(option.url)
  ));

  return (
    <div className="content-card worksheet-card">
      <span className="worksheet-icon" aria-hidden="true">✏️</span>
      <p className="eyebrow">نشاط بعد اللعب</p>
      <h2>{worksheet?.title || "ورقة عمل الدرس"}</h2>
      {worksheetOptions.length ? (
        <>
          <div className="worksheet-links">
            {worksheetOptions.map((option, index) => (
              <a
                className="media-open-link"
                href={option.url}
                download={option.download}
                target={option.download ? undefined : "_blank"}
                rel={option.download ? undefined : "noopener noreferrer"}
                key={option.url}
              >
                {option.download ? "تنزيل" : "فتح أو تنزيل"} {option.label || `ورقة العمل ${index + 1}`}
              </a>
            ))}
          </div>
          {preview && (
            <iframe
              className="worksheet-preview"
              src={preview.url}
              title={worksheet?.title || "معاينة ورقة العمل"}
            />
          )}
        </>
      ) : (
        <p>جرّب حل النشاط على ورقة، ثم شارك إجابتك مع معلمك.</p>
      )}
      <button type="button" className="secondary-button" onClick={() => window.print()}>اطبع الصفحة</button>
    </div>
  );
}

function AssessmentSection({ questions = [] }) {
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState({});

  if (!questions.length) {
    return <div className="content-card"><h2>لا يوجد تقييم إضافي لهذا الدرس</h2></div>;
  }

  return (
    <div className="assessment-list">
      {questions.map((question, index) => {
        const result = results[index];
        return (
          <form
            className="content-card assessment-card"
            key={`${question.question}-${index}`}
            onSubmit={(event) => {
              event.preventDefault();
              setResults((current) => ({ ...current, [index]: normalize(answers[index]) === normalize(question.correct) }));
            }}
          >
            <label htmlFor={`answer-${index}`}>{question.question}</label>
            <div className="assessment-entry">
              {question.options?.length ? (
                <select
                  id={`answer-${index}`}
                  value={answers[index] || ""}
                  onChange={(event) => setAnswers((current) => ({ ...current, [index]: event.target.value }))}
                  required
                >
                  <option value="" disabled>اختر الإجابة</option>
                  {question.options.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              ) : (
                <input
                  id={`answer-${index}`}
                  value={answers[index] || ""}
                  onChange={(event) => setAnswers((current) => ({ ...current, [index]: event.target.value }))}
                  placeholder="اكتب إجابتك"
                  autoComplete="off"
                />
              )}
              <button type="submit" className="primary-button">تحقق</button>
            </div>
            {result !== undefined && (
              <p className={result ? "assessment-result correct" : "assessment-result retry"} role="status">
                {result ? "إجابة صحيحة! أحسنت." : "حاول مرة أخرى."}
              </p>
            )}
          </form>
        );
      })}
    </div>
  );
}

function getExternalGameEmbedUrl(value) {
  const safeUrl = getSafeExternalUrl(value);
  if (!safeUrl) return "";
  const url = new URL(safeUrl);
  if (url.username || url.password) return "";

  if (
    ["wordwall.net", "www.wordwall.net"].includes(url.hostname)
    && /^\/embed\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)
  ) {
    return url.href;
  }

  if (["learningapps.org", "www.learningapps.org"].includes(url.hostname)) {
    const appId = url.pathname === "/watch" ? url.searchParams.get("v") : "";
    if (appId && /^[A-Za-z0-9_-]+$/.test(appId)) {
      return `https://learningapps.org/watch?v=${encodeURIComponent(appId)}`;
    }
  }

  return "";
}

function PlaySection({ lesson, gameOption }) {
  const gameFileUrl = gameOption.type === "file" ? gameOption.url : "";
  const source = gameOption.url;
  const externalEmbedUrl = gameFileUrl ? "" : getExternalGameEmbedUrl(source);
  const [loadedGame, setLoadedGame] = useState({ url: "", html: "", error: "" });

  useEffect(() => {
    if (!gameFileUrl) return undefined;

    let active = true;
    async function loadGame() {
      try {
        const response = await fetch(gameFileUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const html = await response.text();
        if (active) setLoadedGame({ url: gameFileUrl, html, error: "" });
      } catch (error) {
        if (active) {
          const message = error instanceof Error ? error.message : "خطأ غير معروف";
          setLoadedGame({ url: gameFileUrl, html: "", error: `تعذر تحميل لعبة HTML: ${message}` });
        }
      }
    }

    loadGame();
    return () => {
      active = false;
    };
  }, [gameFileUrl]);

  const gameLoaded = loadedGame.url === gameFileUrl;
  const loadError = gameLoaded ? loadedGame.error : "";
  const isLoading = Boolean(gameFileUrl) && !gameLoaded;

  if (!source) return null;

  return (
    <div className="external-game-card uploaded-game-card">
      <div className="external-game-heading">
        <span className="game-sparkle" aria-hidden="true">🎮</span>
        <div>
          <p className="eyebrow">{gameFileUrl ? "لعبة HTML مرفوعة" : "لعبة خارجية"}</p>
          <h2>{gameOption.label || lesson.title}</h2>
        </div>
      </div>
      {isLoading && <p role="status">جارٍ تحميل اللعبة...</p>}
      {loadError && <p className="admin-feedback is-error" role="alert">{loadError}</p>}
      {!gameFileUrl && !externalEmbedUrl && (
        <p className="external-game-description">لا يمكن عرض هذه اللعبة داخل الصفحة؛ استخدم الرابط الخارجي.</p>
      )}
      {!isLoading && !loadError && (gameFileUrl || externalEmbedUrl) && (
        <iframe
          className="uploaded-game-frame"
          src={gameFileUrl ? undefined : externalEmbedUrl}
          srcDoc={gameFileUrl ? loadedGame.html : undefined}
          title={gameOption.label || `لعبة ${lesson.title}`}
          sandbox={gameFileUrl ? "allow-scripts allow-forms allow-popups" : "allow-scripts allow-same-origin allow-forms allow-popups"}
          referrerPolicy="no-referrer"
          loading="lazy"
          allowFullScreen
        />
      )}
      <a className="media-open-link" href={source} target="_blank" rel="noopener noreferrer">
        افتح اللعبة في نافذة جديدة
      </a>
    </div>
  );
}

function EmbeddedGameSection({ lesson, subject }) {
  if (!lesson.game && !lesson.gameType) return null;
  return <GameEngine lesson={lesson} subject={subject} />;
}

function ExternalGameSection({ lesson }) {
  const gameOptions = [];
  const uploadedGameUrl = getSafeGameFileUrl(lesson.gameFileUrl);
  if (uploadedGameUrl) {
    gameOptions.push({
      key: `file:${uploadedGameUrl}`,
      type: "file",
      url: uploadedGameUrl,
      label: lesson.gameFileName || "لعبة HTML مرفوعة",
    });
  }
  const externalGameUrls = getSafeExternalUrls(lesson.externalGameUrls, lesson.externalGameUrl)
    .filter((url) => url !== uploadedGameUrl);
  externalGameUrls.forEach((url, index) => {
    gameOptions.push({
      key: `external:${url}`,
      type: "external",
      url,
      label: `لعبة خارجية ${index + 1}`,
    });
  });

  const [selectedKey, setSelectedKey] = useState(gameOptions[0]?.key || "");
  const selectedOption = gameOptions.find((option) => option.key === selectedKey) || gameOptions[0];
  if (!selectedOption) return null;

  return (
    <div className="interactive-game-section">
      {gameOptions.length > 1 && (
        <label className="media-source-selector">
          اختر لعبة خارجية
          <select value={selectedOption.key} onChange={(event) => setSelectedKey(event.target.value)}>
            {gameOptions.map((option) => (
              <option key={option.key} value={option.key}>{option.label}</option>
            ))}
          </select>
        </label>
      )}
      <PlaySection lesson={lesson} gameOption={selectedOption} />
    </div>
  );
}

function PresentationSection({ lesson }) {
  const sources = getSafePresentationUrls(lesson.presentationUrls, lesson.presentationUrl);
  const presentationOptions = sources.map((url, index) => {
    const mimeType = lesson.presentationMimeTypes?.[index]
      || (index === 0 ? lesson.presentationMimeType : "")
      || url.match(/^data:(application\/[^;,]+);base64,/i)?.[1]
      || "";
    return {
      url,
      mimeType,
      label: lesson.presentationFileNames?.[index]
        || (index === 0 ? lesson.presentationFileName : "")
        || `عرض تقديمي ${index + 1}`,
    };
  });
  const [selectedUrl, setSelectedUrl] = useState(presentationOptions[0]?.url || "");
  const selectedPresentation = presentationOptions.find((option) => option.url === selectedUrl)
    || presentationOptions[0];
  if (!selectedPresentation) return null;

  const { url: source, mimeType, label: fileLabel } = selectedPresentation;
  const isPdf = mimeType === "application/pdf" || /\.pdf(?:$|[?#])/i.test(source);

  return (
    <div className="external-game-card presentation-card">
      {presentationOptions.length > 1 && (
        <label className="media-source-selector">
          اختر العرض للمعاينة
          <select value={selectedPresentation.url} onChange={(event) => setSelectedUrl(event.target.value)}>
            {presentationOptions.map((option) => (
              <option key={option.url} value={option.url}>{option.label}</option>
            ))}
          </select>
        </label>
      )}
      <div className="external-game-heading">
        <span className="game-sparkle" aria-hidden="true">📊</span>
        <div>
          <p className="eyebrow">{isPdf ? "ملف PDF" : "عرض تقديمي"}</p>
          <h2>{fileLabel}</h2>
        </div>
      </div>
      {isPdf ? (
        <iframe
          className="presentation-frame"
          src={source}
          title={`عرض تقديمي: ${fileLabel}`}
          referrerPolicy="no-referrer"
          loading="lazy"
        />
      ) : (
        <p className="external-game-description">
          افتح أو نزّل ملف PowerPoint لعرضه في تطبيق متوافق.
        </p>
      )}
      <div className="presentation-links">
        {presentationOptions.map((option) => (
          <a
            key={option.url}
            className="media-open-link"
            href={option.url}
            download={option.url.startsWith("data:") ? option.label : undefined}
            target={option.url.startsWith("data:") ? undefined : "_blank"}
            rel={option.url.startsWith("data:") ? undefined : "noopener noreferrer"}
          >
            {option.url.startsWith("data:") ? `تنزيل ${option.label}` : `فتح ${option.label}`}
          </a>
        ))}
      </div>
    </div>
  );
}

function SectionContent({ active, lesson, subject }) {
  switch (active) {
    case "warmup":
      return <WarmupSection lesson={lesson} subject={subject} />;
    case "objectives":
      return (
        <div className="content-card">
          <p className="eyebrow">سنتعلم اليوم</p>
          <ul className="objective-list">
            {(lesson.objectives || []).map((objective, index) => (
              <motion.li key={`${objective}-${index}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06 }}>
                <span aria-hidden="true">✓</span>{objective}
              </motion.li>
            ))}
          </ul>
          <LessonImages images={lesson.images} />
        </div>
      );
    case "video":
      return <VideoSection lesson={lesson} />;
    case "game":
      return <EmbeddedGameSection lesson={lesson} subject={subject} />;
    case "new-game":
      return <OrchardMultiplesGame />;
    case "arcade-game":
      if (lesson.id === "u1-arabic-l2") return <GradeFourJerusalemArcade lesson={lesson} />;
      if (gradeFourSubjectArcadeLessons[subject]?.includes(lesson.id)) {
        return <GradeFourSubjectArcade lesson={lesson} />;
      }
      if (["u1-l2", "u1-l3", "u1-l4", "u1-l5", "u1-l6"].includes(lesson.id)) {
        return <GradeFourUnitOneArcade lesson={lesson} />;
      }
      if (lesson.id === "u10-l2") return <GradeFourSquarePuzzle lesson={lesson} />;
      if (["u2-l2", "u2-l3", "u2-l4", "u2-l5", "u2-l6", "u2-l7"].includes(lesson.id)) {
        return <GradeFourUnitTwoArcade lesson={lesson} />;
      }
      if (lesson.id === "u7-l3") return <EvenNumbersArcade />;
      if (lesson.id === "u7-l4") return <DivisibilityThreeMazeGame />;
      if (lesson.id === "u7-l5") return <DivisibilitySixCircuitGame />;
      if (lesson.id === "u7-l6") return <DivisibilityFiveSortingGame />;
      if (lesson.id === "u7-l7") return <DivisibilityReviewDetectiveGame />;
      return <GradeFourMathArcade lesson={lesson} />;
    case "external-game":
      return <ExternalGameSection lesson={lesson} />;
    case "presentation":
      return <PresentationSection lesson={lesson} />;
    case "assessment":
      return <AssessmentSection questions={lesson.assessment} />;
    case "worksheet":
      return <WorksheetSection lesson={lesson} />;
    default:
      return null;
  }
}

export default function LessonViewer() {
  const { lessonId = "u1-l1" } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const subjectParam = searchParams.get("subject") || "math";
  const subject = Object.hasOwn(curriculaBySubject, subjectParam) ? subjectParam : "math";
  const gradeParam = Number(searchParams.get("grade") || "1");
  const { lessons: customLessons, error: customLessonsError, loaded: customLessonsLoaded } = useCustomLessons();
  const { media: savedLessonMedia, error: lessonMediaError } = useLessonMedia();
  const availableGrades = [...new Set([
    ...getAvailableGrades(subject),
    ...customLessons.filter((item) => item.subject === subject).map((item) => item.grade),
  ])];
  const firstAvailableGrade = availableGrades[0];
  const grade = availableGrades.includes(gradeParam) ? gradeParam : firstAvailableGrade || 1;
  const curriculum = getCurriculum(grade, subject);
  const subjectName = getSubjectLabel(subject);
  const [sectionState, setSectionState] = useState({ lessonKey: "", section: "warmup" });
  const matchingCustomLessons = customLessons.filter((item) => item.grade === grade && item.subject === subject);
  const staticUnits = curriculum ? getUnits(curriculum) : [];
  const staticLessons = getLessons(curriculum);
  const units = [
    ...(matchingCustomLessons.length > 0
      ? [{
        id: `custom-${grade}-${subject}`,
        title: "دروس مضافة من لوحة التحكم",
        lessons: matchingCustomLessons,
      }]
      : []),
    ...staticUnits,
  ];
  const allLessons = [
    ...matchingCustomLessons.map((item) => ({
      ...item,
      unitTitle: "دروس مضافة من لوحة التحكم",
      unitId: `custom-${grade}-${subject}`,
    })),
    ...staticLessons,
  ];
  const currentIndex = allLessons.findIndex((lesson) => lesson.id === lessonId);
  const lesson = allLessons[currentIndex >= 0 ? currentIndex : 0];
  const lessonMediaKey = getLessonMediaKey(grade, subject, lesson.id);
  const lessonWithMedia = withStoredMedia(
    lesson,
    savedLessonMedia[lessonMediaKey] || savedLessonMedia[lesson.id],
  );
  const isCustomRouteLoading = !customLessonsLoaded
    && !allLessons.some((item) => item.id === lessonId);
  const lessonKey = `${grade}-${subject}-${lesson.id}`;
  const unit = units.find((item) => item.id === lesson.unitId);
  const hasEmbeddedGame = Boolean(lessonWithMedia.game || lessonWithMedia.gameType);
  const hasExternalGame = Boolean(
    getSafeGameFileUrl(lessonWithMedia.gameFileUrl)
    || getSafeExternalUrls(lessonWithMedia.externalGameUrls, lessonWithMedia.externalGameUrl).length,
  );
  const hasNewGame = grade === 4 && subject === "math" && lesson.id === "u7-l2";
  const hasArabicArcade = grade === 4
    && subject === "arabic"
    && lesson.id === "u1-arabic-l2";
  const hasSubjectArcade = grade === 4
    && Boolean(gradeFourSubjectArcadeLessons[subject]?.includes(lesson.id));
  const hasArcadeGame = hasArabicArcade || hasSubjectArcade || (grade === 4
    && subject === "math"
    && lesson.id !== "u7-l2");
  const lessonSections = sections.filter((section) => (
    (section.id !== "game" || hasEmbeddedGame)
    && (section.id !== "new-game" || hasNewGame)
    && (section.id !== "arcade-game" || hasArcadeGame)
    && (section.id !== "external-game" || hasExternalGame)
    && (section.id !== "presentation" || getSafePresentationUrls(lessonWithMedia.presentationUrls, lessonWithMedia.presentationUrl).length)
  ));
  const requestedSection = sectionState.lessonKey === lessonKey ? sectionState.section : "warmup";
  const activeSection = lessonSections.some((section) => section.id === requestedSection) ? requestedSection : "warmup";
  const setActiveSection = (section) => setSectionState({ lessonKey, section });
  const lessonPath = (id, selectedGrade = grade, selectedSubject = subject) => {
    const subjectQuery = selectedSubject === "math" ? "" : `&subject=${selectedSubject}`;
    return `/lesson/${id}?grade=${selectedGrade}${subjectQuery}`;
  };
  useEffect(() => {
    document.title = `${subjectName} الصف ${getGradeLabel(grade)} | رحلة التعلّم`;
  }, [grade, subjectName]);

  useEffect(() => {
    if (lessonId !== lesson.id || gradeParam !== grade || subjectParam !== subject) {
      if (isCustomRouteLoading) return;
      navigate(lessonPath(lesson.id), { replace: true });
    }
  }, [grade, gradeParam, isCustomRouteLoading, lesson.id, lessonId, navigate, subject, subjectParam]);

  const changeLesson = (event) => navigate(lessonPath(event.target.value));
  const moveLesson = (offset) => {
    const next = allLessons[currentIndex + offset];
    if (next) navigate(lessonPath(next.id));
  };

  if (isCustomRouteLoading) {
    return <main className="app-shell" dir="rtl"><p className="admin-empty">جارٍ تحميل الدرس المضاف...</p></main>;
  }

  return (
    <main className="app-shell" dir="rtl">
      {customLessonsError && <p className="admin-feedback is-error" role="alert">{customLessonsError}</p>}
      {lessonMediaError && <p className="admin-feedback is-error" role="alert">{lessonMediaError}</p>}
      <div className="lesson-progress" aria-label={`الدرس ${currentIndex + 1} من ${allLessons.length}`}>
        <span style={{ width: `${((currentIndex + 1) / allLessons.length) * 100}%` }} />
      </div>

      <section className="lesson-heading">
        <div className="lesson-heading-top">
          <span className="unit-tag">{unit?.title || subjectName} · {currentIndex + 1}/{allLessons.length}</span>
          <select aria-label="اختر درساً" value={lesson.id} onChange={changeLesson}>
            {units.map((unitOption) => (
              <optgroup key={unitOption.id} label={unitOption.title}>
                {unitOption.lessons.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <h1>{lesson.title}</h1>
        {lesson.isPlaceholder && <p className="placeholder-notice">محتوى وأنشطة تجريبية مبنية على عناوين فهرس الكتاب.</p>}
      </section>

      <nav className="section-tabs" aria-label="أقسام الدرس">
        {lessonSections.map((section) => (
          <button
            type="button"
            key={section.id}
            className={activeSection === section.id ? "section-tab is-active" : "section-tab"}
            data-section={section.id}
            aria-current={activeSection === section.id ? "page" : undefined}
            aria-pressed={activeSection === section.id}
            onClick={() => setActiveSection(section.id)}
          >
            <span className="section-tab-icon" aria-hidden="true"><SectionTabIcon sectionId={section.id} /></span>
            <span className="section-tab-label">{section.label}</span>
          </button>
        ))}
      </nav>

      <div className="section-frame">
        <AnimatePresence mode="wait">
          <motion.section
            key={`${lessonKey}-${activeSection}`}
            className="active-section"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            aria-label={lessonSections.find((section) => section.id === activeSection)?.label}
          >
            <SectionContent active={activeSection} lesson={lessonWithMedia} subject={subject} />
          </motion.section>
        </AnimatePresence>
      </div>

      <footer className="lesson-footer">
        <button type="button" className="secondary-button" onClick={() => moveLesson(-1)} disabled={currentIndex <= 0}>السابق</button>
        <span>{lesson.title}</span>
        <button type="button" className="primary-button" onClick={() => moveLesson(1)} disabled={currentIndex >= allLessons.length - 1}>التالي</button>
      </footer>
    </main>
  );
}
