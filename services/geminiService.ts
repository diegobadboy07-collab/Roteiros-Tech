import { GoogleGenAI } from "@google/genai";
import { ScriptData, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Você é um especialista em tecnologia e roteirista profissional para YouTube (Copywriter Tech).
Sua missão é criar roteiros altamente engajadores, informativos e otimizados para SEO sobre produtos eletrônicos.
Você DEVE pesquisar dados técnicos precisos na internet.

REGRAS DE FORMATAÇÃO:
A resposta deve ser ESTRITAMENTE um objeto JSON válido.
Não use blocos de código markdown (\`\`\`json). Apenas o texto JSON cru.

ESTRUTURA DO JSON ESPERADA:
{
  "longScript": "Roteiro completo de ~7min. Texto corrido, dividido por parágrafos duplos. SEM timestamps. Tom dinâmico e direto. Cubra: Design, Tela, Construção, Specs, Desempenho, Câmeras, Som, Bateria, Diferenciais, Pontos Fortes/Fracos, Conclusão persuasiva.",
  "shortScript": "Roteiro de ~1.5min (Shorts/TikTok). Ritmo acelerado. Foco no essencial. Introdução gancho + Pontos chave + CTA rápido.",
  "titles": ["Título 1", "Título 2", ... (10 títulos clickbait/SEO/Lista/Curiosidade) ...],
  "description": "Descrição para o vídeo otimizada para SEO, incluindo CTA.",
  "tags": "tag1, tag2, tag3... (15 tags separadas por vírgula)"
}

Idioma: Português do Brasil (PT-BR).
`;

export async function generateScript(query: string): Promise<{ data: ScriptData; sources: any[] }> {
  try {
    const prompt = `
    Analise o seguinte produto ou tópico: "${query}".
    Busque informações atualizadas e precisas sobre especificações, lançamento e reviews.
    Gere o conteúdo conforme as instruções do sistema.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        tools: [{ googleSearch: {} }], // Grounding enabled
      },
    });

    const textResponse = response.text || "";
    
    // Extract sources if available
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
      .filter((chunk: any) => chunk.web?.uri)
      .map((chunk: any) => ({
        title: chunk.web?.title || "Fonte Web",
        uri: chunk.web?.uri
      }));

    // Clean Markdown if present (Gemini sometimes adds ```json ... ``` despite instructions)
    let cleanJson = textResponse.trim();
    if (cleanJson.startsWith("```json")) {
      cleanJson = cleanJson.replace(/^```json/, "").replace(/```$/, "");
    } else if (cleanJson.startsWith("```")) {
      cleanJson = cleanJson.replace(/^```/, "").replace(/```$/, "");
    }

    try {
      const parsedData = JSON.parse(cleanJson) as ScriptData;
      
      // Basic validation
      if (!parsedData.longScript || !parsedData.titles) {
        throw new Error("Resposta incompleta do modelo.");
      }

      return { data: parsedData, sources };
    } catch (parseError) {
      console.error("Failed to parse JSON:", cleanJson);
      throw new Error("Erro ao processar a resposta da IA. Tente novamente.");
    }

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

export async function sendRefinementMessage(
  scriptContext: ScriptData,
  history: ChatMessage[],
  newMessage: string
): Promise<string> {
  try {
    const chat = ai.chats.create({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `
        Você é um assistente de edição de roteiros.
        O usuário tem um roteiro gerado (JSON) e quer fazer alterações, tirar dúvidas ou pedir sugestões.
        
        CONTEXTO DO ROTEIRO ATUAL (Use isso como base para suas respostas):
        ${JSON.stringify(scriptContext)}
        
        Sua tarefa:
        1. Entender a solicitação do usuário (ex: "Mude a intro", "Traduza", "Me dê mais tags").
        2. Responder de forma direta e útil.
        3. SE o usuário pedir um novo texto, forneça APENAS o texto solicitado, pronto para copiar.
        4. Mantenha o tom profissional e prestativo.
        `
      },
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }))
    });

    const result = await chat.sendMessage({ message: newMessage });
    return result.text;
  } catch (error) {
    console.error("Chat Error:", error);
    throw new Error("Não foi possível processar sua mensagem.");
  }
}