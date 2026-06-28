import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
import csv
import os

# ==========================================
# 1. Configuration 
# ==========================================

FILE_ZERO_SHOT = r'C:\Users\shaur\OneDrive\Desktop\GenAI Project\419 Project\results_and_graphs\zero_shot_metrics_100.csv'
FILE_FEW_SHOT  = r'C:\Users\shaur\OneDrive\Desktop\GenAI Project\419 Project\results_and_graphs\few_shot_metrics_100.csv'
FILE_COT       = r'C:\Users\shaur\OneDrive\Desktop\GenAI Project\419 Project\results_and_graphs\cot_metrics_100.csv'
FILE_FINETUNED = r'C:\Users\shaur\OneDrive\Desktop\GenAI Project\419 Project\results_and_graphs\gsm8k_finetuned_results.csv'

# Automatically figure out where to save the graphs based on your file paths
SAVE_DIR = os.path.dirname(FILE_ZERO_SHOT)

# ==========================================
# 2. Bulletproof Data Loading
# ==========================================

def load_and_tag_data(filepath, style_name):
    """Uses Python's native CSV reader to safely bypass text containing commas."""
    records = []
    
    if not os.path.exists(filepath):
        print(f"Error: File not found -> {filepath}")
        return pd.DataFrame()
        
    try:
        with open(filepath, 'r', encoding='utf-8', errors='replace') as f:
            reader = csv.reader(f)
            for row_num, row in enumerate(reader):
                correct = None
                tokens = None
                
                # Scan across the row to find the exact cell that is just "True" or "False"
                for i, cell_value in enumerate(row):
                    clean_val = cell_value.strip().lower()
                    
                    if clean_val in ['true', 'false']:
                        correct = 1 if clean_val == 'true' else 0
                        
                        # In your format, tokens are strictly the column immediately after True/False
                        if i + 1 < len(row):
                            try:
                                tokens = float(row[i+1])
                            except ValueError:
                                pass # Not a number, ignore
                        break # Stop scanning this row once we found the True/False column
                
                # Only add the row if we successfully found both metrics
                if correct is not None and tokens is not None:
                    records.append({
                        'Prompt_Style': style_name, 
                        'Accuracy': correct, 
                        'Tokens': tokens
                    })
                    
        clean_df = pd.DataFrame(records)
        print(f"Success: Loaded {len(clean_df)} valid rows for {style_name}")
        return clean_df
        
    except Exception as e:
        print(f"Fatal error reading {filepath}: {e}")
        return pd.DataFrame()

# Load all datasets
print("--- Loading data ---")
df_zs = load_and_tag_data(FILE_ZERO_SHOT, 'Zero-Shot')
df_fs = load_and_tag_data(FILE_FEW_SHOT, 'Few-Shot')
df_cot = load_and_tag_data(FILE_COT, 'Chain-of-Thought')
df_ft = load_and_tag_data(FILE_FINETUNED, 'Fine-Tuned')

# Combine into a single DataFrame
df_all = pd.concat([df_zs, df_fs, df_cot, df_ft], ignore_index=True)

if df_all.empty:
    raise ValueError("Data loading failed entirely. Please check the CSV contents.")

# ==========================================
# 3. Data Aggregation
# ==========================================

summary = df_all.groupby('Prompt_Style').agg(
    Accuracy_Pct=('Accuracy', lambda x: x.mean() * 100),
    Avg_Tokens=('Tokens', 'mean')
).reset_index()

# Sort highest to lowest accuracy
summary = summary.sort_values(by='Accuracy_Pct', ascending=False)

print("\n--- Summary Statistics ---")
print(summary.to_string(index=False))

# ==========================================
# 4. Visualization (Separate Plots)
# ==========================================

sns.set_theme(style="whitegrid")
plt.rcParams.update({'font.size': 12})
order_list = summary['Prompt_Style'].tolist() # Keep consistent sorting across all plots

print("\n--- Generating Plots ---")

# --- PLOT 1: ACCURACY ---
plt.figure(figsize=(8, 6))
ax1 = sns.barplot(
    data=summary, x='Prompt_Style', y='Accuracy_Pct', 
    hue='Prompt_Style', palette='viridis', legend=False, order=order_list
)
plt.title('GSM8K Accuracy by Prompting Style', fontsize=16, fontweight='bold', pad=15)
plt.ylabel('Accuracy (%)', fontweight='bold')
plt.xlabel('', fontweight='bold')
plt.ylim(0, 105)

# Add percentages on top
for p in ax1.patches:
    ax1.annotate(f'{p.get_height():.1f}%', (p.get_x() + p.get_width() / 2., p.get_height()),
                 ha='center', va='bottom', fontsize=12, color='black', xytext=(0, 5), textcoords='offset points')

acc_path = os.path.join(SAVE_DIR, 'plot_1_accuracy.png')
plt.tight_layout()
plt.savefig(acc_path, dpi=300)
plt.close()
print(f"Saved: {acc_path}")

# --- PLOT 2: AVERAGE TOKENS ---
plt.figure(figsize=(8, 6))
ax2 = sns.barplot(
    data=summary, x='Prompt_Style', y='Avg_Tokens', 
    hue='Prompt_Style', palette='magma', legend=False, order=order_list
)
plt.title('Average Token Consumption', fontsize=16, fontweight='bold', pad=15)
plt.ylabel('Average Tokens per Question', fontweight='bold')
plt.xlabel('', fontweight='bold')

# Add numbers on top
for p in ax2.patches:
    ax2.annotate(f'{p.get_height():.0f}', (p.get_x() + p.get_width() / 2., p.get_height()),
                 ha='center', va='bottom', fontsize=12, color='black', xytext=(0, 5), textcoords='offset points')

tok_path = os.path.join(SAVE_DIR, 'plot_2_avg_tokens.png')
plt.tight_layout()
plt.savefig(tok_path, dpi=300)
plt.close()
print(f"Saved: {tok_path}")

# --- PLOT 3: TOKEN VARIANCE (BOXPLOT) ---
plt.figure(figsize=(8, 6))
ax3 = sns.boxplot(
    data=df_all, x='Prompt_Style', y='Tokens', 
    hue='Prompt_Style', palette='pastel', legend=False, order=order_list
)
plt.title('Token Distribution and Variance', fontsize=16, fontweight='bold', pad=15)
plt.ylabel('Total Tokens', fontweight='bold')
plt.xlabel('', fontweight='bold')

var_path = os.path.join(SAVE_DIR, 'plot_3_token_variance.png')
plt.tight_layout()
plt.savefig(var_path, dpi=300)
plt.close()
print(f"Saved: {var_path}")

print("\nAll visualizations completed successfully!")