import { useState, useEffect } from 'react';
import { questionsAPI, categoriesAPI } from '../services/api';

export default function QuestionBankAPI() {
    const [questions, setQuestions] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isExpanded, setIsExpanded] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [newQuestion, setNewQuestion] = useState({
        question_text: '',
        answer_text: '',
        category: '',
        difficulty_level: 'medium',
        tags: '',
    });

    // Load categories and questions on mount
    useEffect(() => {
        loadCategories();
        loadQuestions();
    }, []);

    const loadCategories = async () => {
        try {
            const data = await categoriesAPI.getAll();
            // Handle both array and paginated response
            setCategories(Array.isArray(data) ? data : (data.results || []));
        } catch (err) {
            console.error('Failed to load categories:', err);
        }
    };

    const loadQuestions = async () => {
        try {
            setLoading(true);
            const data = await questionsAPI.getAll();
            // Handle both array and paginated response
            setQuestions(Array.isArray(data) ? data : (data.results || []));
        } catch (err) {
            setError('Failed to load questions');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setNewQuestion({
            ...newQuestion,
            [e.target.name]: e.target.value,
        });
    };

    const handleAddQuestion = async () => {
        if (!newQuestion.question_text || !newQuestion.answer_text) {
            setError('Please fill in question and answer');
            return;
        }

        try {
            setLoading(true);
            setError('');
            const created = await questionsAPI.create({
                question_text: newQuestion.question_text,
                answer_text: newQuestion.answer_text,
                category: newQuestion.category || null,
                difficulty_level: newQuestion.difficulty_level,
                tags: newQuestion.tags,
            });

            setQuestions([created, ...questions]);
            setNewQuestion({
                question_text: '',
                answer_text: '',
                category: '',
                difficulty_level: 'medium',
                tags: '',
            });
        } catch (err) {
            setError(err.message || 'Failed to add question');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteQuestion = async (id) => {
        if (!confirm('Are you sure you want to delete this question?')) return;

        try {
            await questionsAPI.delete(id);
            setQuestions(questions.filter((q) => q.id !== id));
        } catch (err) {
            setError('Failed to delete question');
            console.error(err);
        }
    };

    const handleSearch = async (query) => {
        if (!query.trim()) {
            loadQuestions();
            return;
        }

        try {
            setLoading(true);
            const data = await questionsAPI.search(query);
            setQuestions(data);
        } catch (err) {
            setError('Search failed');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filterByCategory = async (categoryId) => {
        if (!categoryId) {
            loadQuestions();
            return;
        }

        try {
            setLoading(true);
            const data = await questionsAPI.getByCategory(categoryId);
            setQuestions(data);
        } catch (err) {
            setError('Failed to filter by category');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
return (
  <div
    className="
      w-full
      h-[16rem]
      bg-white
      border-t
      shadow-2xl
      flex flex-col
    "
  >
    {/* Header */}
    <div className="h-12 px-4 flex items-center justify-between bg-gray-100 border-b">
      <h2 className="font-semibold text-gray-700">📚 Question Bank</h2>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-sm hover:scale-110 transition"
      >
        {isExpanded ? "▼" : "▲"}
      </button>
    </div>

    {/* Collapsible Content */}
    {isExpanded && (
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Controls */}
        <div className="w-80 border-r bg-gray-50 p-3 space-y-3 overflow-y-auto">
          {/* Search */}
          <input
            type="text"
            placeholder="Search questions..."
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-blue-400"
          />

          {/* Category Filter */}
          <select
            onChange={(e) => filterByCategory(e.target.value)}
            className="w-full px-3 py-2 border rounded-md text-sm focus:ring-2 focus:ring-blue-400"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {/* Add Question */}
          <div className="pt-2 border-t space-y-2">
            <textarea
              name="question_text"
              value={newQuestion.question_text}
              onChange={handleInputChange}
              placeholder="Question"
              rows="2"
              className="w-full px-3 py-2 border rounded-md text-sm"
            />

            <textarea
              name="answer_text"
              value={newQuestion.answer_text}
              onChange={handleInputChange}
              placeholder="Answer"
              rows="2"
              className="w-full px-3 py-2 border rounded-md text-sm"
            />

            <select
              name="difficulty_level"
              value={newQuestion.difficulty_level}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-md text-sm"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>

            <button
              onClick={handleAddQuestion}
              disabled={loading}
              className="w-full bg-blue-500 text-white py-2 rounded-md text-sm hover:bg-blue-600 disabled:bg-gray-400"
            >
              {loading ? "Adding..." : "Add Question"}
            </button>
          </div>
        </div>

        {/* Right: Questions List */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {loading && questions.length === 0 ? (
            <p className="text-center text-gray-500 text-sm">Loading…</p>
          ) : questions.length === 0 ? (
            <p className="text-center text-gray-500 text-sm">
              No questions available
            </p>
          ) : (
            questions.map((q) => (
              <div
                key={q.id}
                className="border rounded-lg p-3 hover:bg-gray-50 transition"
              >
                <div className="flex justify-between mb-1">
                  <p className="font-medium text-sm">{q.question_text}</p>
                  <span className="text-xs bg-blue-100 px-2 py-1 rounded">
                    {q.difficulty_level}
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-2">
                  {q.answer_text}
                </p>

                <div className="flex justify-between text-xs text-gray-500">
                  <span>{q.category_name}</span>
                  <button
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    )}
  </div>
);

}
