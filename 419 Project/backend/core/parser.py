import re

class ReasoningParser:
    def __init__(self):
        # Regex to find the GSM8K standard answer format (e.g., #### 42)
        self.answer_regex = r"####\s*(-?\d+(?:\.\d+)?)"
        # Regex to find step markers like "Step 1:", "1.", or double newlines
        self.step_split_regex = r"(?:\n\d+\.|\nStep\s*\d+:|^\d+\.|\n\n)"

    def extract_final_answer(self, text):
        """Finds the numeric value after the #### marker."""
        match = re.search(self.answer_regex, text)
        if match:
            # Remove commas if present (e.g., 1,000 -> 1000)
            return match.group(1).replace(',', '')
        return None

    def extract_steps(self, text):
        """Splits the text into a list of individual reasoning steps."""
        # Remove the final answer part from the reasoning text to avoid duplication
        reasoning_part = text.split("####")[0].strip()
        
        # Split by markers
        raw_steps = re.split(self.step_split_regex, reasoning_part)
        
        # Clean up: remove empty strings and very short fragments
        steps = [s.strip() for s in raw_steps if len(s.strip()) > 5]
        return steps

    def parse(self, raw_llm_output):
        """Main entry point to convert raw text to structured data."""
        return {
            "steps": self.extract_steps(raw_llm_output),
            "final_answer": self.extract_final_answer(raw_llm_output),
            "full_text": raw_llm_output
        }