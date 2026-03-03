import { useState } from "react";

export default function QuestionBank(){
  const [questions, setQuestions] = useState([]);
  const [isExpanded, setIsExpanded] = useState(true);
  const [newQuestion, setNewQuestion] = useState({
    question: "",
    options: ["", "", "", ""],
    correctAnswer: null
  });

  const handleQuestionChange = (e) => {
    setNewQuestion({ ...newQuestion, question: e.target.value });
  };

  const handleOptionChange = (index, value) => {
    const updatedOptions = [...newQuestion.options];
    updatedOptions[index] = value;
    setNewQuestion({ ...newQuestion, options: updatedOptions });
  };

  const handleCorrectAnswerChange = (index) => {
    setNewQuestion({ ...newQuestion, correctAnswer: index });
  };

  const handleAddQuestion = () => {
    if (newQuestion.question && newQuestion.options.every(opt => opt.trim())) {
      setQuestions([...questions, newQuestion]);
      setNewQuestion({
        question: "",
        options: ["", "", "", ""],
        correctAnswer: null
      });
    } else {
      alert("Please fill all fields");
    }
  };

  const handleDeleteQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-pink-200 w-90 p-2 rounded-lg max-h-screen flex flex-col">
      
      {/* Header with Toggle */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">Question Bank</h2>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-lg cursor-pointer hover:scale-110 transition"
        >
          {isExpanded ? "▼" : "▶"}
        </button>
      </div>

      {/* Collapsible Content */}
      {isExpanded && (
        <>
          {/* Input Form */}
          <div className="bg-white p-4 rounded-lg mb-4 space-y-3">
            <div>
              <label className="block text-sm font-semibold mb-1">Question</label>
              <input
                type="text"
                value={newQuestion.question}
                onChange={handleQuestionChange}
                placeholder="Enter question"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold">Options</label>
              {newQuestion.options.map((option, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input
                    type="radio"
                    name="correct"
                    // checked={newQuestion.correctAnswer === index}
                    onChange={() => handleCorrectAnswerChange(index)}
                    className="cursor-pointer"
                  />
                  <input
                    type="text"
                    value={option}
                    onChange={(e) => handleOptionChange(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={handleAddQuestion}
              className="w-full bg-blue-500 text-white py-2 rounded-lg hover:bg-blue-600 font-semibold"
            >
              Add Question
            </button>
          </div>

          {/* Questions List - Scrollable */}
          <div className="space-y-3 overflow-y-auto max-h-49 pr-2">
            {questions.length === 0 ? (
              <p className="text-gray-500 text-center">No questions added yet</p>
            ) : (
              questions.map((q, index) => (
                <div key={index} className="bg-white p-2 rounded-lg">
                  <p className="font-semibold mb-2">{index + 1}. {q.question}</p>
                  <ul className="space-y-0 ml-4 text-sm">
                    {q.options.map((opt, optIndex) => (
                      <li key={optIndex}>
                        {q.correctAnswer !== null && optIndex === q.correctAnswer ? "✓ " : "  "}
                        {opt}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handleDeleteQuestion(index)}
                    className="mt-0 text-red-500 hover:text-red-700 text-sm font-semibold"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}