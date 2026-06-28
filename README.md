# Finetuning LLMs for Multistep Reasoning with QLoRA

Fine-tuned a 7B-parameter LLM on mathematical reasoning problems using parameter-efficient methods, achieving 58-60% accuracy with **half the inference latency** of prompting-based approaches while consuming significantly fewer tokens.

---

## Motivation

Small language models (< 10B parameters) are computationally efficient but traditionally underperform on complex reasoning tasks. This project evaluates how fine-tuning compares to prompting-based approaches on multistep reasoning.

Tested four strategies on the GSM8K dataset:
- Zero-shot (baseline)
- Few-shot prompting
- Chain-of-Thought prompting
- QLoRA fine-tuning

Result: Fine-tuning achieved the highest accuracy while consuming fewer tokens and running faster than all prompting methods.

---

## Results

Comprehensive evaluation across four inference methods on GSM8K (8,792 grade school math problems):

| Method | Accuracy | Avg Tokens | Inference Time |
|--------|----------|-----------|---|
| **Fine-tuned (QLoRA)** | 58-60% | 194 | ✓ Fastest |
| Few-shot prompting | 48-50% | 354 | 1.8× slower |
| Zero-shot prompting | 38-39% | 266 | 1.4× slower |
| Chain-of-Thought | 35% | 261 | 1.3× slower |

**Key takeaway**: QLoRA fine-tuning is 40+ tokens cheaper per inference than few-shot and runs in half the time. At scale, this translates to massive cost and latency improvements.

---

## Technical Approach

### Model & Training

- **Base model**: Mistral-7B (4-bit quantized)
- **Fine-tuning method**: QLoRA (Quantized LoRA) via Unsloth
- **Dataset**: GSM8K (8,792 training examples with step-by-step solutions)
- **Training framework**: Hugging Face Transformers + Unsloth

**Training Hyperparameters**:
```
per_device_train_batch_size: 2
gradient_accumulation_steps: 4
warmup_steps: 50
max_steps: 500
learning_rate: 2e-4
optimizer: adamw_8bit
scheduler: cosine decay
precision: bf16 (or fp16 fallback)
logging: TensorBoard
```

**Training characteristics**:
- Convergence: Step 300-400
- Checkpoints: Saved every 50 steps (2-checkpoint rolling window)
- Memory: ~16GB VRAM (vs. 48GB full fine-tuning)
- Speed: 2× faster training with Unsloth

### Backend Architecture

- **Framework**: FastAPI (async inference server)
- **Model loading**: 4-bit quantized Mistral-7B via Unsloth
- **Deployment**: Google Colab GPU (T4/A100)
- **Tunneling**: ngrok for external access
- **Responses**: Structured JSON with reasoning tokens, latency tracking, token consumption metrics

### Frontend

- **Framework**: Next.js 14 (React + TypeScript)
- **Key features**:
  - Interactive reasoning graphs (step-by-step visualization)
  - Real-time token consumption counter
  - Inference timing breakdown
  - Correctness dashboard (validates against ground truth)
  - Preset problem library
  - Copy-to-clipboard for reasoning traces

### Integration

Frontend connects to backend via ngrok tunnel. All inference responses include full token logs and latency metrics for transparency and optimization.

---

## Key Features

✓ **Comparative benchmarking**: Zero-shot vs. few-shot vs. CoT vs. fine-tuning in one unified codebase

✓ **Reasoning transparency**: Step-by-step reasoning graphs showing exactly how the model reached each answer

✓ **Production-ready metrics**: Track accuracy, latency, and token efficiency across all methods

✓ **Parameter efficiency**: QLoRA reduces training memory from 48GB to ~16GB without sacrificing performance

✓ **Accessible deployment**: Runs on free-tier Colab GPUs; no expensive infrastructure required

---

## Tech Stack

| Component | Technology |
|-----------|------------|
| **ML/Training** | PyTorch, Transformers, Unsloth, QLoRA, TensorBoard |
| **Backend** | FastAPI, Uvicorn, Pydantic |
| **Frontend** | Next.js 14, React, TypeScript, Tailwind CSS |
| **Infrastructure** | Google Colab, ngrok tunneling |
| **Data** | GSM8K, SVAMP (datasets) |

---

## Getting Started

### Prerequisites
```bash
Python 3.10+
PyTorch 2.0+ (CUDA 11.8+ for GPU)
Node.js 18+ (frontend only)
```

### Training the Model

**Main training notebook**: `training/Finetuning_Using_Unsloth.ipynb`

**Critical hyperparameters** (from actual config):
- Batch size: 2 (per device)
- Gradient accumulation: 4 steps
- Learning rate: 2e-4
- Warmup: 50 steps
- Max training steps: 500
- Optimizer: adamw_8bit
- Scheduler: cosine decay
- Precision: bf16 (auto-detects or falls back to fp16)

Checkpoints saved every 50 steps. Training converges around step 300-400.

**Data preprocessing**: See `utils/preprocess_GSM8K.py` for dataset preparation.

### Backend & Frontend

- **Backend server**: `backend/Backend_FastAPI.py` — FastAPI inference endpoint
- **Frontend app**: `frontend/` — Next.js application with reasoning visualization
- **Setup & deployment**: Coming soon (detailed walkthrough)

### Monitoring Training

Training logs and checkpoints saved to `models/` directory. Metrics tracked via TensorBoard.

---

## Dataset

**GSM8K** (Grade School Math 8K)
- 8,792 training examples, 1,319 test examples
- Natural language grade school math problems with step-by-step solutions
- Format: question → reasoning chain → numerical answer
- Also included: SVAMP dataset for additional evaluation

**Bias & limitations**: GSM8K is predominantly mathematical. Model learns strong arithmetic reasoning but may struggle with non-mathematical multistep problems.

---

## Results Interpretation

**Fine-tuning wins on two fronts**:

1. **Accuracy**: 58-60% vs. 35-50% for prompting methods. The model learned to structure multistep reasoning internally rather than relying on in-context examples.

2. **Efficiency**: 194 tokens per response vs. 354 for few-shot. Fewer tokens = faster generation, lower costs at scale.

**Why Chain-of-Thought underperforms**: Forcing explicit step-by-step verbalization added token overhead without the benefit of long-term fine-tuning on reasoning patterns. The fine-tuned model learned implicit reasoning structure more efficiently.

---

## Limitations

- **Domain bias**: Heavy mathematical focus; limited diversity in problem types
- **Model scale**: Results specific to 7B parameters; larger models have different accuracy/efficiency tradeoffs
- **Generalization**: Single-dataset fine-tuning narrows capabilities; production use should train on mixed datasets
- **Evaluation**: GSM8K-specific performance; robustness on other reasoning tasks unknown

---

## Future Directions

- **Scale experiments**: Fine-tune Mistral-13B and Llama-2-70B to explore model size vs. reasoning quality
- **Dataset diversity**: Train on SVAMP, MATH, synthetic reasoning datasets to reduce mathematical bias
- **Multi-task learning**: Combine math, logic, and commonsense reasoning for broader applicability
- **Model deployment**: Publish fine-tuned checkpoint to Hugging Face Hub with inference API
- **Quantization**: Explore 3-bit and 2-bit quantization for mobile/edge deployment
- **Robustness**: Test adversarial examples and out-of-distribution problems to understand failure modes

---

## Project Structure

```
.
├── backend/
│   └── Backend_FastAPI.py              # FastAPI inference server
├── data/
│   ├── processed/
│   │   └── gsm8k_train_full.json
│   └── raw_data/
│       ├── GSM8K Dataset/
│       └── SVAMP Dataset/
├── frontend/                            # Next.js application
├── models/                              # Model checkpoints & cache
├── Notebooks/
│   ├── Baseline_Model_...              # Zero-shot baseline experiments
│   ├── FineTuned_Model_...             # Fine-tuned model inference
│   └── mixed-maths-reasoning/          # Mixed dataset experiments
├── results_and_graphs/                  # Metrics, visualizations, comparison charts
├── training/
│   └── Finetuning_Using_Unsloth.ipynb  # Main fine-tuning notebook
├── utils/
│   ├── preprocess_GSM8K.py             # Data preprocessing
│   └── visualization_results.py        # Metrics visualization
└── .gitignore
```

---

## Citation

```bibtex
@misc{llm_reasoning_qora,
  title={Finetuning LLMs for Multistep Reasoning with QLoRA},
  author={Your Name},
  year={2024},
  howpublished={\url{https://github.com/yourusername/repo-name}}
}
```

---

## License

MIT License. See LICENSE file for details.

---

**Next steps**: Detailed backend/frontend setup walkthrough and live demo link coming soon.
