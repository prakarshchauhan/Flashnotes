import { useEffect, useRef, useState } from "react";
import { flashcardsAPI } from "../services/api";

export default function FlashCardStackWithAPI() {
  const [cards, setCards] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [newCard, setNewCard] = useState({
    front: "",
    back: "",
  });

  const scrollLock = useRef(false);
  const deltaBuffer = useRef(0);

  /* -------------------- API -------------------- */

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    try {
      const data = await flashcardsAPI.getAll();
      setCards(Array.isArray(data) ? data : data.results || []);
    } catch {
      setError("Failed to load flashcards");
    }
  };

  // const addFlashcard = async () => {
  //   setNewCard({ ...newCard, back: "" })
  //   if (!newCard.front) {
  //     setError("Front and Back required");
  //     return;
  //   }

  //   try {
  //     setLoading(true);
  //     const created = await flashcardsAPI.create(newCard);
  //     setCards((prev) => [...prev, created]);
  //     setNewCard({ front: "", back: "" });
  //     setShowForm(false);
  //   } catch {
  //     setError("Failed to add flashcard");
  //   } finally {
  //     setLoading(false);
  //   }
  // };
const addFlashcard = async () => {
  if (!newCard.front.trim()) {
    setError("Front required");
    return;
  }

  try {
    setLoading(true);

    const created = await flashcardsAPI.create(newCard);

    // 🚨 HARD REQUIREMENT
    if (!created?.id) {
      throw new Error("API did not return card ID");
    }

    setCards((prev) => [...prev, created]);
    setNewCard({ front: "", back: "" });
    setShowForm(false);
  } catch (err) {
    setError(err.message || "Failed to add flashcard");
  } finally {
    setLoading(false);
  }
};

  // const deleteFlashcard = async () => {
  //   if (!cards[activeIndex]) return;
  //   if (!confirm("Delete this flashcard?")) return;

  //   try {
  //     await flashcardsAPI.delete(cards[activeIndex].id);
  //     const updated = cards.filter((_, i) => i !== activeIndex);
  //     setCards(updated);
  //     setActiveIndex((i) => Math.max(0, i - 1));
  //   } catch {
  //     setError("Delete failed");
  //   }
  // };
  const deleteFlashcard = async () => {
  const card = cards[activeIndex];
  if (!card) return;

  if (!confirm("Delete this flashcard?")) return;

  try {
    await flashcardsAPI.delete(card.id);

    setCards((prev) => {
      const updated = prev.filter((_, i) => i !== activeIndex);

      // FIX: adjust index based on new array length
      setActiveIndex((prevIndex) => {
        if (updated.length === 0) return 0;
        if (prevIndex >= updated.length) return updated.length - 1;
        return prevIndex;
      });

      return updated;
    });
  } catch {
    setError("Delete failed");
  }
};


  /* -------------------- NAV -------------------- */

  const total = cards.length;

  const goNext = () => setActiveIndex((i) => Math.min(i + 1, total - 1));
  const goPrev = () => setActiveIndex((i) => Math.max(i - 1, 0));

  const handleWheel = (e) => {
    e.preventDefault();
    if (scrollLock.current) return;

    deltaBuffer.current += e.deltaY;
    if (Math.abs(deltaBuffer.current) < 40) return;

    scrollLock.current = true;
    deltaBuffer.current > 0 ? goNext() : goPrev();
    deltaBuffer.current = 0;

    setTimeout(() => (scrollLock.current = false), 500);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowDown") goNext();
      if (e.key === "ArrowUp") goPrev();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [total]);

  /* -------------------- UI -------------------- */

  return (
    <div className="flex flex-col items-center gap-2">
      {error && (
        <div className="bg-red-100 text-red-700 px-4 py-2 rounded">
          {error}
        </div>
      )}

      <div className="flex gap-40">

      {/* Add Button */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="bg-green-500 text-white -ml-30 px-6 py-2 rounded-lg font-semibold"
        >
        {showForm ? "Cancel" : "+ Add Flashcard"}
      </button>
      {cards.length > 0 && (
        <button
        onClick={deleteFlashcard}
        className="text-red-500 font-semibold -ml-30"
        >
          Delete Current Card
        </button>
      )}
      </div>
      {/* Add Form */}
      {showForm && (
        <div className="bg-white p-4 -ml-30 rounded-lg shadow w-[30rem] space-y-0">
          <textarea
            placeholder="Front"
            className="w-full border rounded p-2"
            value={newCard.front}
            onChange={(e) => setNewCard({ ...newCard, front: e.target.value })}
          />
          <button
            onClick={addFlashcard}
            disabled={loading}
            className="bg-blue-500 text-white w-full py-2 rounded"
          >
            {loading ? "Adding..." : "Add"}
          </button>
        </div>
      )}
      

      {/* STACK UI */}
      <div
        onWheel={handleWheel}
        onMouseEnter={() => (document.body.style.overflow = "hidden")}
        onMouseLeave={() => (document.body.style.overflow = "")}
        className="relative w-160 h-[26rem] flex -ml-20 items-start overflow-hidden"
      >
        {cards.map((card, index) => {
          const offset = index - activeIndex;
          if (offset < -2 || offset > 2) return null;

          return (
            <div
              key={card.id ?? `card-${index}`}
              style={{
                transform: `translateY(${offset * 18}px) scale(${1 - Math.abs(offset) * 0.04})`,
                zIndex: 50 - Math.abs(offset),
                opacity: offset === 0 ? 1 : 0.9,
              }}
              className="absolute transition-all duration-500 w-[42rem] max-w-[90%] h-[22rem]
                         bg-white border rounded-xl shadow-lg p-4 overflow-y-auto"
            >
              {offset === 0 && (
                <div className="absolute top-3 right-4 text-xs text-gray-500">
                  {activeIndex + 1} / {total}
                </div>
              )}

              {offset === 0 ? (
                <div className="space-y-4">
                  <div
                    contentEditable
                    suppressContentEditableWarning
                    className="font-semibold text-lg"
                  >
                    {card.front}
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Delete */}
      
    </div>
  );
}