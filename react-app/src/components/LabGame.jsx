import { useState } from "react";
import { DndContext, KeyboardSensor, PointerSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

const defaultIngredients = [
  { id: "seed", label: "بذرة", icon: "🌰" },
  { id: "water", label: "ماء", icon: "💧" },
  { id: "air", label: "هواء", icon: "💨" },
  { id: "warmth", label: "دفء مناسب", icon: "🌡️" },
  { id: "soil", label: "تربة", icon: "🟤" },
  { id: "stone", label: "حجر", icon: "🪨" },
];

function Ingredient({ item, placed, onAdd }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `lab-${item.id}`,
    data: { ingredientId: item.id },
    disabled: placed,
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      className={`lab-ingredient drag-source${isDragging ? " is-dragging" : ""}${placed ? " is-placed" : ""}`}
      style={{ transform: CSS.Transform.toString(transform) }}
      onClick={() => {
        if (!isDragging && !placed) onAdd(item.id);
      }}
      disabled={placed}
      aria-label={`${item.label}${placed ? "، أضيف إلى الأصيص" : "، اسحب أو المس للإضافة"}`}
      {...attributes}
      {...listeners}
    >
      <span aria-hidden="true">{item.icon}</span>
      <strong>{item.label}</strong>
      {placed && <small aria-hidden="true">✓</small>}
    </button>
  );
}

function PlantPot({ stage, placedCount, totalCount }) {
  const { setNodeRef, isOver } = useDroppable({ id: "lab-pot" });
  const stageLabels = [
    "أضف البذرة والماء والهواء والدفء المناسب.",
    "أضفت البذرة؛ أضف الماء والهواء والدفء المناسب.",
    "توفر الماء والهواء؛ أضف الدفء المناسب.",
    "نبتت البذرة؛ اكتملت شروط الإنبات.",
  ];

  return (
    <div
      ref={setNodeRef}
      className={`lab-pot-zone${isOver ? " can-drop" : ""}${stage === 3 ? " is-grown" : ""}`}
      role="group"
      aria-label="منطقة تجربة إنبات البذرة"
    >
      <div className="lab-pot-progress" aria-label={`أضيف ${placedCount} من ${totalCount} مكونات`}>
        <span>المكونات</span>
        <strong>{placedCount} / {totalCount}</strong>
      </div>
      <svg className="lab-plant-illustration" viewBox="0 0 240 180" role="img" aria-label={stageLabels[stage]}>
        <path className="lab-pot" d="M75 116 L87 164 Q120 175 153 164 L165 116Z" />
        <path className="lab-soil" d="M66 112 Q120 96 174 112 L160 162 Q120 176 80 162 Z" />
        <path className="lab-pot-rim" d="M62 112 Q120 97 178 112" />
        {stage > 0 && <ellipse className="lab-seed" cx="120" cy="111" rx="9" ry="5" />}
        {stage >= 2 && (
          <>
            <path className="lab-stem" d={stage === 2 ? "M120 111 C119 100 122 95 120 83" : "M120 111 C118 94 122 79 120 55"} />
            <path className="lab-leaf" d={stage === 2 ? "M120 94 C103 91 101 80 104 76 C115 76 121 84 120 94Z" : "M119 84 C97 80 94 65 99 59 C113 60 121 71 119 84Z"} />
            <path className="lab-leaf" d={stage === 2 ? "M121 87 C138 84 141 74 138 70 C127 70 120 78 121 87Z" : "M121 70 C143 65 147 51 142 46 C128 47 119 57 121 70Z"} />
          </>
        )}
        {stage === 3 && <path className="lab-leaf" d="M119 58 C103 55 101 43 105 39 C116 40 122 48 119 58Z" />}
        {stage === 3 && <path className="lab-warmth" d="M180 57 C172 49 188 43 180 34 M194 57 C186 49 202 43 194 34" />}
      </svg>
      <p>{stageLabels[stage]}</p>
    </div>
  );
}

export default function LabGame({ lesson }) {
  const game = lesson.game || {};
  const ingredients = game.ingredients?.length ? game.ingredients : defaultIngredients;
  const requiredIngredients = game.requiredIngredients?.length
    ? game.requiredIngredients
    : ["seed", "water", "air", "warmth"];
  const optionalIngredients = game.optionalIngredients || ["soil"];
  const [placedIngredients, setPlacedIngredients] = useState([]);
  const [message, setMessage] = useState("اسحب العنصر إلى الأصيص أو المسه لإضافته.");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 100, tolerance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const hasSeed = placedIngredients.includes("seed");
  const hasWaterAndAir = placedIngredients.includes("water") && placedIngredients.includes("air");
  const complete = requiredIngredients.every((id) => placedIngredients.includes(id));
  const stage = complete ? 3 : hasSeed && hasWaterAndAir ? 2 : hasSeed ? 1 : 0;

  function addIngredient(id) {
    if (placedIngredients.includes(id)) return;
    if (!requiredIngredients.includes(id) && !optionalIngredients.includes(id)) {
      setMessage("هذا العنصر لا يساعد البذرة على الإنبات. جرّب عنصراً آخر.");
      return;
    }

    const next = [...placedIngredients, id];
    setPlacedIngredients(next);
    if (requiredIngredients.every((required) => next.includes(required))) {
      setMessage("ممتاز! توفرت شروط الإنبات ونبتت البذرة.");
    } else if (optionalIngredients.includes(id)) {
      setMessage("التربة تساعد على تثبيت النبتة، لكنها ليست شرطاً أساسياً للإنبات.");
    } else {
      setMessage("أحسنت! أضف بقية شروط الإنبات.");
    }
  }

  function handleDragEnd({ active, over }) {
    if (over?.id === "lab-pot") addIngredient(active.data.current?.ingredientId);
  }

  return (
    <section className={`game-card lab-game${complete ? " has-success" : ""}`}>
      <header className="game-header-row">
        <div className="game-heading">
          <span className="game-sparkle" aria-hidden="true">🧪</span>
          <div>
            <h2>{game.title || "مختبر إنبات البذور"}</h2>
            <p>{game.prompt || "اكتشف ما تحتاجه البذرة لكي تنمو."}</p>
          </div>
        </div>
      </header>

      <DndContext
        sensors={sensors}
        onDragEnd={handleDragEnd}
      >
        <PlantPot
          stage={stage}
          placedCount={requiredIngredients.filter((id) => placedIngredients.includes(id)).length}
          totalCount={requiredIngredients.length}
        />
        <div className="lab-ingredient-tray" aria-label="أدوات المختبر">
          {ingredients.map((item) => (
            <Ingredient
              key={item.id}
              item={item}
              placed={placedIngredients.includes(item.id)}
              onAdd={addIngredient}
            />
          ))}
        </div>
      </DndContext>

      {complete && (
        <div className="lab-complete" role="status">
          <span aria-hidden="true">🌱</span>
          <strong>اكتملت التجربة: نمت البذرة!</strong>
        </div>
      )}
      <p className={`game-feedback${complete ? " is-success" : ""}`} role="status" aria-live="polite">
        {message}
      </p>
    </section>
  );
}
