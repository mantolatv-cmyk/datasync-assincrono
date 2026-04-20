'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useData } from '@/contexts/DataContext';
import { generateCopilotResponse, getSuggestionsForStep, type CopilotMessage } from '@/lib/copilot-knowledge';

export default function ComplianceCopilot() {
  const { currentStep } = useData();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Olá! 👋 Sou o **Copilot de Conformidade** do DataSync. Estou aqui para ajudar durante o processo de homologação.\n\nPergunte-me sobre **LGPD**, **DPO**, **criptografia**, **SLAs** ou cualquer dúvida sobre compliance!',
      timestamp: new Date().toISOString(),
      suggestions: getSuggestionsForStep(currentStep).map(s => s.question),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Update suggestions when step changes
  useEffect(() => {
    const suggestions = getSuggestionsForStep(currentStep);
    if (messages.length === 1) {
      setMessages(prev => [{
        ...prev[0],
        suggestions: suggestions.map(s => s.question),
      }]);
    }
  }, [currentStep, messages.length]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: CopilotMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate thinking delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700));

    const response = generateCopilotResponse(text);
    const suggestions = getSuggestionsForStep(currentStep);

    const assistantMsg: CopilotMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      content: response,
      timestamp: new Date().toISOString(),
      suggestions: suggestions.map(s => s.question).filter(q => q !== text).slice(0, 3),
    };

    setMessages(prev => [...prev, assistantMsg]);
    setIsTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const formatMessage = (content: string) => {
    // Simple markdown-like formatting
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>')
      .replace(/• /g, '&nbsp;&nbsp;• ')
      .replace(/\d\. /g, (match) => `&nbsp;&nbsp;${match}`);
  };

  if (!isOpen) {
    return (
      <button
        className="copilot-fab"
        onClick={() => setIsOpen(true)}
        id="copilot-open-btn"
        title="Copilot de Conformidade"
      >
        <div className="copilot-fab-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/>
            <path d="M9 18h6"/>
            <path d="M10 22h4"/>
            <rect x="4" y="10" width="16" height="8" rx="2"/>
          </svg>
        </div>
        <div className="copilot-fab-pulse" />
      </button>
    );
  }

  return (
    <div className={`copilot-panel ${isMinimized ? 'minimized' : ''}`} id="copilot-panel">
      {/* Header */}
      <div className="copilot-header">
        <div className="copilot-header-left">
          <div className="copilot-avatar">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a4 4 0 0 1 4 4v2a4 4 0 0 1-8 0V6a4 4 0 0 1 4-4z"/>
              <rect x="4" y="10" width="16" height="8" rx="2"/>
            </svg>
          </div>
          <div>
            <div className="copilot-title">Copilot LGPD</div>
            <div className="copilot-subtitle">
              <span className="copilot-status-dot" />
              Online • Motor NLP v3.0
            </div>
          </div>
        </div>
        <div className="copilot-header-actions">
          <button onClick={() => setIsMinimized(!isMinimized)} className="copilot-header-btn">
            {isMinimized ? '□' : '—'}
          </button>
          <button onClick={() => setIsOpen(false)} className="copilot-header-btn">
            ✕
          </button>
        </div>
      </div>

      {/* Messages */}
      {!isMinimized && (
        <>
          <div className="copilot-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`copilot-msg copilot-msg-${msg.role}`}>
                {msg.role === 'assistant' && (
                  <div className="copilot-msg-avatar">🤖</div>
                )}
                <div className="copilot-msg-bubble">
                  <div
                    className="copilot-msg-text"
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                  />
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="copilot-suggestions">
                      {msg.suggestions.map((suggestion, i) => (
                        <button
                          key={i}
                          className="copilot-suggestion-btn"
                          onClick={() => sendMessage(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="copilot-msg copilot-msg-assistant">
                <div className="copilot-msg-avatar">🤖</div>
                <div className="copilot-msg-bubble">
                  <div className="copilot-typing">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="copilot-input-area">
            <input
              type="text"
              placeholder="Pergunte sobre LGPD, DPO, Segurança..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
              id="copilot-input"
            />
            <button
              className="copilot-send-btn"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || isTyping}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
