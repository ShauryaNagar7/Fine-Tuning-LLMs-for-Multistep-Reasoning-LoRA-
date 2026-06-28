import StepCard from './StepCard';

export default function ReasoningMap({ steps }) {
  if (!steps || steps.length === 0) return null;

  return (
    <div className="reasoning-map">
      {steps.map((step, index) => (
        <StepCard
          key={index}
          stepNumber={index + 1}
          title={step.title}
          content={step.content}
          status={step.status}
          isMath={step.isMath}
        />
      ))}
    </div>
  );
}
