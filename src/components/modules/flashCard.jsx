import { useEffect, useRef, useState } from "react";

export default function FlashCardStack() {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollLock = useRef(false);
  const deltaBuffer = useRef(0);

  const cards = Array.from({ length: 5 });
  const total = cards.length;

  const goNext = () => {
    setActiveIndex((i) => Math.min(i + 1, total - 1));
  };

  const goPrev = () => {
    setActiveIndex((i) => Math.max(i - 1, 0));
  };

  const lockBodyScroll = () => {
  document.body.style.overflow = "hidden";
};

const unlockBodyScroll = () => {
  document.body.style.overflow = "";
};


  const handleWheel = (e) => {
    e.preventDefault();
    if (scrollLock.current) return;

    deltaBuffer.current += e.deltaY;
    if (Math.abs(deltaBuffer.current) < 40) return;

    scrollLock.current = true;
    deltaBuffer.current > 0 ? goNext() : goPrev();
    deltaBuffer.current = 0;

    setTimeout(() => {
      scrollLock.current = false;
    }, 500);
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowDown") goNext();
      if (e.key === "ArrowUp") goPrev();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div
    onWheel={handleWheel}
    onMouseEnter={lockBodyScroll}
    onMouseLeave={unlockBodyScroll}
    className="relative w-175 h-[26rem] flex justify-center items-center overflow-hidden"
    >
      {cards.map((_, index) => {
        const offset = index - activeIndex;
        if (offset < -2 || offset > 2) return null;
        
        return (
          <div
          key={index}
          style={{
            transform: `
            translateY(${offset * 18}px)
            scale(${1 - Math.abs(offset) * 0.04})
            `,
            zIndex: 50 - Math.abs(offset),
            opacity: offset === 0 ? 1 : 0.9,
          }}
          className="
          absolute
          transition-all duration-500 ease-in-out
          w-[42rem] max-w-[90%] h-[22rem]
          bg-white
          border border-gray-300
          rounded-xl
          shadow-lg
          p-4
          text-gray-800
          overflow-y-auto
          "
          >
            {/* Page number INSIDE active card */}
            {offset === 0 && (
              <div className="absolute top-3 right-4 text-xs text-gray-500">
                {activeIndex + 1} / {total}
                <div>
                  <button key={(activeIndex + 1) / total} className="text-lg">▶</button>
                </div>
              </div>
            )}

            {offset === 0 ? (
              <div
              contentEditable
              suppressContentEditableWarning
              className="w-full h-full pt-4 focus:outline-none selection:bg-blue-200"
              >
              </div>
            ) : (
              <div className="hidden">
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
