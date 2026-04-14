import re

class ReasoningEvaluator:
    def __init__(self):
        pass

    def verify_numeric_accuracy(self, model_answer, ground_truth):
        """Checks if the model's final number matches the dataset answer."""
        if model_answer is None: return False
        try:
            return float(model_answer) == float(ground_truth)
        except ValueError:
            return False

    def check_arithmetic_errors(self, steps):
        """
        Scans steps for equations like '5 + 3 = 8' and verifies the math.
        Returns a list of detected errors.
        """
        errors = []
        # Looks for patterns: [number] [operator] [number] = [number]
        eq_pattern = r"(\d+(?:\.\d+)?)\s*([\+\-\*\/])\s*(\d+(?:\.\d+)?)\s*=\s*(\d+(?:\.\d+)?)"
        
        for i, step in enumerate(steps):
            matches = re.findall(eq_pattern, step)
            for num1, op, num2, reported in matches:
                try:
                    # Construct expression string for eval
                    expression = f"{num1} {op} {num2}"
                    actual = eval(expression)
                    if abs(actual - float(reported)) > 1e-9: # Float tolerance
                        errors.append({
                            "step_index": i,
                            "equation": f"{num1}{op}{num2}={reported}",
                            "actual": actual
                        })
                except ZeroDivisionError:
                    errors.append({"step_index": i, "equation": "Div by zero", "actual": None})
        return errors

    def check_internal_consistency(self, steps, model_answer):
        """Checks if the final answer is actually mentioned in the last step."""
        if not steps or model_answer is None:
            return False
        last_step = steps[-1].lower()
        return str(model_answer) in last_step

    def run_full_eval(self, parsed_data, ground_truth):
        """Runs all checks and returns a metrics report."""
        steps = parsed_data['steps']
        model_ans = parsed_data['final_answer']

        acc = self.verify_numeric_accuracy(model_ans, ground_truth)
        math_errors = self.check_arithmetic_errors(steps)
        consistent = self.check_internal_consistency(steps, model_ans)

        return {
            "is_correct": acc,
            "has_arithmetic_errors": len(math_errors) > 0,
            "arithmetic_errors": math_errors,
            "is_internally_consistent": consistent,
            "num_steps": len(steps)
        }