'use client';

import React, { type ReactNode } from 'react';

interface Step {
  number: number;
  label: string;
}

interface StepWizardProps {
  steps: Step[];
  currentStep: number;
  children: ReactNode;
}

export default function StepWizard({ steps, currentStep, children }: StepWizardProps) {
  return (
    <div>
      {/* Steps Indicator */}
      <div className="steps-indicator" id="step-wizard-indicator">
        {steps.map((step, index) => (
          <div className="step-item" key={step.number}>
            {/* Step Node */}
            <div
              className={`step-node ${
                index === currentStep ? 'active' : index < currentStep ? 'completed' : ''
              }`}
              id={`step-node-${step.number}`}
            >
              {index < currentStep ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                step.number
              )}
              <span className="step-label">{step.label}</span>
            </div>

            {/* Connector */}
            {index < steps.length - 1 && (
              <div className={`step-connector ${index < currentStep ? 'completed' : ''}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div
        className="animate-fade-in"
        key={currentStep}
        style={{ marginTop: 'var(--space-xl)' }}
      >
        {children}
      </div>
    </div>
  );
}
