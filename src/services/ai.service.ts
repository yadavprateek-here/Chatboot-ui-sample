
import { Injectable, inject } from '@angular/core';
import { GoogleGenAI } from '@google/genai';
import { TenantService } from './tenant.service';
import { ChatMessage } from '../models/types';

@Injectable({ providedIn: 'root' })
export class AIService {
  private tenantService = inject(TenantService);
  private ai = new GoogleGenAI({ apiKey: (process.env as any).API_KEY });

  async chat(userMessage: string, history: ChatMessage[]): Promise<string> {
    const tenant = this.tenantService.activeTenant();
    const docs = this.tenantService.tenantDocuments();
    
    // RAG: Basic Semantic/Keyword Search (Client-side simulation)
    // In a real product, this would call a Vector DB backend (e.g., Pinecone, Weaviate)
    const context = this.retrieveContext(userMessage, docs);

    const systemPrompt = `
      ${tenant.systemInstruction}
      
      CRITICAL INSTRUCTIONS:
      - ONLY answer based on the PROVIDED CONTEXT below.
      - If the answer is NOT in the context, say "I'm sorry, I don't have information on that. Would you like to speak with a human representative?"
      - NEVER mention that you are an AI model or that you are using specific data files.
      - Keep responses professional and concise.
      - Use markdown for formatting.
      - TONE: ${tenant.name} brand voice.

      CONTEXT:
      ${context}
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          { role: 'user', parts: [{ text: systemPrompt }] },
          ...history.map(h => ({
            role: h.role === 'assistant' ? 'model' : 'user' as any,
            parts: [{ text: h.content }]
          })),
          { role: 'user', parts: [{ text: userMessage }] }
        ],
        config: {
          temperature: 0.1, // Low temperature for high precision RAG
          topP: 0.8,
          thinkingConfig: { thinkingBudget: 0 } // Fast response for chat
        }
      });

      return response.text;
    } catch (error) {
      console.error('AI Chat Error:', error);
      return "I'm having trouble connecting to the brain. Please try again in a moment.";
    }
  }

  private retrieveContext(query: string, documents: any[]): string {
    // Basic Keyword matching simulation for the RAG demo
    // We look for documents that share words with the query
    const queryTerms = query.toLowerCase().split(' ').filter(t => t.length > 3);
    
    if (queryTerms.length === 0) {
      return documents.map(d => d.content).join('\n\n');
    }

    const relevantDocs = documents.filter(doc => {
      const content = doc.content.toLowerCase();
      return queryTerms.some(term => content.includes(term));
    });

    // If nothing specific found, provide a snippet of everything to be safe
    const finalDocs = relevantDocs.length > 0 ? relevantDocs : documents.slice(0, 2);
    
    return finalDocs.map(d => `[Source: ${d.title}]\n${d.content}`).join('\n\n---\n\n');
  }
}
