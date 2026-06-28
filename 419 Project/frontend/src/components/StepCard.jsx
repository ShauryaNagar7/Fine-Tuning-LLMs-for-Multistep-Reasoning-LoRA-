export default function StepCard({ stepNumber, title, content, status, isMath }) {
  // Add animation delay based on step number for cascading effect
  const cardStyle = {
    animationDelay: `${stepNumber * 0.15}s`
  };

  return (
    <div className={`step-card ${status}`} style={cardStyle}>
      <div className="step-number">
        {status === 'success' ? '✓' : status === 'error' ? '!' : stepNumber}
      </div>
      
      <h3 className="step-title">
        {title}
        {status === 'error' && <span className="error-badge">Hallucination Detected</span>}
      </h3>
      
      <div className="step-content">
        {isMath ? (
          <div className="math-formula">
            {content}
          </div>
        ) : (
          <p>{content}</p>
        )}
      </div>
    </div>
  );
}
