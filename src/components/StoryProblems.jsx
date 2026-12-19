import { useState, useEffect, useCallback } from 'react'
import Question from './Question'
import MultipleChoice from './MultipleChoice'
import Feedback from './Feedback'
import { generateQuestionBatch } from '../utils/questionGenerator'
import { playSfx, speakText } from '../utils/soundManager'

function StoryProblems({ difficulty, onBack, soundEnabled = true, onEarnBonusStars }) {
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [score, setScore] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    setQuestions(generateQuestionBatch('story', difficulty, 10))
    setCurrentIndex(0)
    setScore(0)
    setIsComplete(false)
  }, [difficulty])

  const currentQuestion = questions[currentIndex]

  const handleAnswer = (answer) => {
    const isCorrect = answer === currentQuestion.answer
    if (isCorrect) {
      playSfx('correct', soundEnabled)
      setScore((prev) => prev + 1)
    } else {
      playSfx('wrong', soundEnabled)
    }
    setFeedback({ isCorrect })
  }

  const handleContinue = useCallback(() => {
    setFeedback(null)
    if (feedback?.isCorrect) {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex((prev) => prev + 1)
      } else {
        playSfx('fanfare', soundEnabled)
        onEarnBonusStars?.(2)
        setIsComplete(true)
      }
    }
  }, [feedback, currentIndex, questions.length, soundEnabled, onEarnBonusStars])

  const handleRestart = () => {
    playSfx('tap', soundEnabled)
    setQuestions(generateQuestionBatch('story', difficulty, 10))
    setCurrentIndex(0)
    setScore(0)
    setIsComplete(false)
  }

  if (questions.length === 0) {
    return <div className="chalk-text">Loading...</div>
  }

  if (isComplete) {
    return (
      <div className="completion-screen">
        <h2 className="title">All Done! (+2 ⭐)</h2>
        <div className="score-display" style={{ fontSize: '1.5rem', marginBottom: '15px' }}>
          You got {score} out of {questions.length} correct!
        </div>
        <div className="feedback-icon" style={{ fontSize: '4rem', marginBottom: '15px' }}>
          {score === questions.length ? '🏆' : score >= questions.length / 2 ? '⭐' : '💪'}
        </div>
        <div className="section-buttons">
          <button type="button" className="btn btn-green" onClick={handleRestart}>
            Play Again
          </button>
          <button type="button" className="btn btn-back" onClick={onBack}>
            Back to Menu
          </button>
        </div>
      </div>
    )
  }

  const readQuestion = () => {
    if (!currentQuestion) return
    speakText(currentQuestion.story || currentQuestion.question || '')
  }

  return (
    <div className="story-section">
      <div className="section-header">
        <button type="button" className="btn btn-back btn-small" onClick={onBack}>
          ← Back
        </button>
        <h2 className="section-title">Story Time 📖</h2>
        <button
          type="button"
          className="btn-icon-speaker btn-speaker-mini"
          onClick={readQuestion}
          aria-label="Read story aloud"
        >
          🔊
        </button>
      </div>

      {/* Progress dots */}
      <div className="progress-container">
        {questions.map((_, index) => (
          <div
            key={index}
            className={`progress-dot ${
              index < currentIndex ? 'completed' : index === currentIndex ? 'current' : ''
            }`}
          />
        ))}
      </div>

      {/* Score */}
      <div className="score-display">
        Score: {score} / {questions.length}
      </div>

      {/* Operation hint */}
      <div className="chalk-text" style={{ textAlign: 'center', marginBottom: '10px', opacity: 0.7 }}>
        {currentQuestion.operation === 'addition' ? '(Adding)' : '(Taking Away)'}
      </div>

      {/* Question */}
      <Question question={currentQuestion} showVisuals={difficulty <= 2} />

      {/* Answer input */}
      <MultipleChoice
        choices={currentQuestion.choices}
        onSelect={handleAnswer}
        disabled={feedback !== null}
      />

      {/* Feedback overlay */}
      {feedback && (
        <Feedback isCorrect={feedback.isCorrect} onContinue={handleContinue} />
      )}
    </div>
  )
}

export default StoryProblems
