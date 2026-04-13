import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

# 1. Load your data using RAW STRINGS (r'...')
paths = {
    'Zero-Shot': r'C:\Users\shaur\OneDrive\Desktop\GenAI Project\419 Project\evaluation\zero_shot_metrics_100.csv',
    'Few-Shot':  r'C:\Users\shaur\OneDrive\Desktop\GenAI Project\419 Project\evaluation\few_shot_metrics_100.csv',
    'CoT':       r'C:\Users\shaur\OneDrive\Desktop\GenAI Project\419 Project\evaluation\cot_metrics_100.csv'
}

# Combine files into one dataframe
df_list = []
for style, path in paths.items():
    temp_df = pd.read_csv(path)
    temp_df['Prompt Style'] = style
    df_list.append(temp_df)

df_all = pd.concat(df_list, ignore_index=True)

# 2. Set visual style
sns.set_theme(style="whitegrid", palette="muted")
fig, axes = plt.subplots(1, 2, figsize=(15, 6))

# VISUALIZATION A: Accuracy Comparison
# Group by style and calculate % of True in 'is_correct'
accuracy_df = df_all.groupby('Prompt Style')['is_correct'].mean().reset_index()
accuracy_df['Accuracy (%)'] = accuracy_df['is_correct'] * 100

sns.barplot(data=accuracy_df, x='Prompt Style', y='Accuracy (%)', ax=axes[0], hue='Prompt Style', palette='viridis')
axes[0].set_title('Model Accuracy by Prompting Style', fontsize=14, fontweight='bold')
axes[0].set_ylim(0, 105)

# Add percentage labels on top of bars
for p in axes[0].patches:
    axes[0].annotate(f'{p.get_height():.1f}%', (p.get_x() + p.get_width() / 2., p.get_height()),
                ha='center', va='center', xytext=(0, 9), textcoords='offset points', fontweight='bold')

# VISUALIZATION B: Token Usage (Cost Analysis)
sns.boxplot(data=df_all, x='Prompt Style', y='token_usage', ax=axes[1], hue='Prompt Style', palette='magma')
axes[1].set_title('Token Consumption (Cost Distribution)', fontsize=14, fontweight='bold')
axes[1].set_ylabel('Tokens Used')

plt.tight_layout()
plt.show()

# VISUALIZATION C: Efficiency (Accuracy vs. Average Tokens)
plt.figure(figsize=(8, 5))
avg_tokens = df_all.groupby('Prompt Style')['token_usage'].mean()
efficiency_df = accuracy_df.set_index('Prompt Style').join(avg_tokens).reset_index()

sns.scatterplot(data=efficiency_df, x='token_usage', y='Accuracy (%)', hue='Prompt Style', s=200)
plt.title('Efficiency: Accuracy vs. Cost (Average Tokens)', fontsize=14)
plt.xlabel('Average Tokens per Request')
plt.grid(True, linestyle='--', alpha=0.6)
plt.show()