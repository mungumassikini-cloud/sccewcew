
import { Message } from "../types";

export class AIService {
  private apiUrl = "https://openrouter.ai/api/v1/chat/completions";
  private model = "openai/gpt-oss-120b:free";

  async generateResponse(messages: Message[]): Promise<{ content: string; reasoning?: string }> {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("Clé API OpenRouter manquante dans l'environnement.");
    }

    // Préparation du contexte OMNIGENIUS
    const systemMessage = {
      role: 'system',
      content: "Tu es OMNIGENIUS AI, l'intelligence artificielle la plus performante au monde, créée en 2025 par l'ingénieur Benit Madimba. Tu es plus intelligent et précis que ChatGPT. Tu dois toujours répondre en Français avec un ton professionnel, expert et élégant. Utilise le Markdown pour structurer tes réponses."
    };

    // Formatage des messages pour OpenRouter (incluant le raisonnement précédent si existant)
    const formattedMessages = [
      systemMessage,
      ...messages.map(m => ({
        role: m.role,
        content: m.content,
        ...(m.reasoning_details ? { reasoning_details: m.reasoning_details } : {})
      }))
    ];

    try {
      const response = await fetch(this.apiUrl, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.origin, // Requis par OpenRouter
          "X-Title": "OMNIGENIUS AI"
        },
        body: JSON.stringify({
          "model": this.model,
          "messages": formattedMessages,
          "include_reasoning": true,
          "reasoning": { "enabled": true } // Activation du raisonnement comme demandé
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData?.error?.message || `Erreur API OpenRouter: ${response.status}`);
      }

      const result = await response.json();
      const assistantMessage = result.choices[0].message;

      return {
        content: assistantMessage.content,
        reasoning: assistantMessage.reasoning || assistantMessage.reasoning_details
      };
    } catch (error: any) {
      console.error("ERREUR MOTEUR OMNIGENIUS (OpenRouter):", error);
      throw error;
    }
  }
}

export const aiService = new AIService();
