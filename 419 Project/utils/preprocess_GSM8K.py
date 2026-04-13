import os
import re
import json
from datasets import load_dataset

def clean_gsm8k_logic(text):
    # Removes internal calculator annotations like <<48/2=24>>
    return re.sub(r"<<.*?>>", "", text)

def preprocess_minimal(num_samples=None, output_dir="data/processed"):
    print(" Downloading GSM8K (Main)...")
    dataset = load_dataset("openai/gsm8k", "main", split="test")

    # 1. No Duplicate Samples
    # GSM8K is generally clean, but this ensures uniqueness based on the question
    df = dataset.to_pandas()
    df = df.drop_duplicates(subset=['question'])
    
    # 2. Handle modular sampling
    if num_samples and num_samples < len(df):
        df = df.sample(n=num_samples, random_state=42)
        print(f" Sampled {num_samples} unique instances.")
    else:
        print(f" Processing {len(df)} unique instances.")

    processed_data = []

    for _, row in df.iterrows():
        full_answer = row['answer']
        
        if "####" in full_answer:
            thought_part, final_ans = full_answer.split("####")
        else:
            thought_part, final_ans = full_answer, "N/A"

        clean_thought = clean_gsm8k_logic(thought_part.strip())
        final_ans = final_ans.strip()

        # 3. Consistent Structure & Clean "Final Answer: X" format
        # 4. Only "text" field
        # 5. No <|endoftext|> (omitted here)
        formatted_text = (
            f"### Question:\n{row['question']}\n\n"
            f"### Reasoning:\n{clean_thought}\n\n"
            f"### Final Answer: {final_ans}"
        )
        
        processed_data.append({"text": formatted_text})

    # Save the output
    os.makedirs(output_dir, exist_ok=True)
    output_path = os.path.join(output_dir, "gsm8k_test_minimal.jsonl")
    
    with open(output_path, "w", encoding="utf-8") as f:
        for entry in processed_data:
            f.write(json.dumps(entry) + "\n")

    print(f"🚀 Preprocessing complete! Saved to: {output_path}")

if __name__ == "__main__":
    preprocess_minimal()