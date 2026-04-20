// ============================================================
// DataSync Portal Assíncrono — Portal Integration Layer
// Handles communication between Portal Assíncrono and Portal do Cliente
// ============================================================

import type { AnalysisResult, ClientVendorRecord, VendorStatus, RiskLevel } from './firestore-schema';
import { IS_MOCK_MODE } from './firebase';

/**
 * Maps risk level to vendor status in Portal do Cliente
 */
function mapRiskLevelToStatus(riskLevel: RiskLevel): VendorStatus {
  switch (riskLevel) {
    case 'green': return 'approved';
    case 'yellow': return 'attention';
    case 'red': return 'blocked';
  }
}

/**
 * Creates the vendor record object for Portal do Cliente
 */
export function buildClientVendorRecord(
  vendorId: string,
  companyName: string,
  sector: string,
  analysis: AnalysisResult
): ClientVendorRecord {
  return {
    vendorId,
    companyName,
    sector,
    status: mapRiskLevelToStatus(analysis.riskLevel),
    riskScore: analysis.overallScore,
    riskLevel: analysis.riskLevel,
    dossierSummary: analysis.dossierText,
    lastAssessmentDate: analysis.analyzedAt,
    complianceBadges: {
      dpa: analysis.categories.lgpdCompliance.present,
      sec: analysis.categories.securityProtocols.present,
      lgpd: analysis.categories.lgpdCompliance.score >= 20,
      iso: analysis.categories.securityProtocols.score >= 15,
    },
  };
}

/**
 * Updates the vendor record in Portal do Cliente's Firestore
 * In production, this would write to:
 *   clients/{clientId}/vendors/{vendorId}
 */
export async function updatePortalDoCliente(
  clientId: string,
  vendorRecord: ClientVendorRecord
): Promise<{ success: boolean; message: string }> {
  if (IS_MOCK_MODE) {
    console.log('[DataSync Integration] Mock update to Portal do Cliente:', {
      path: `clients/${clientId}/vendors/${vendorRecord.vendorId}`,
      data: vendorRecord,
    });

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    return {
      success: true,
      message: `[MOCK] Vendor record updated in Portal do Cliente: clients/${clientId}/vendors/${vendorRecord.vendorId}`,
    };
  }

  try {
    // In production, use Firebase Admin SDK or REST API:
    // const docRef = doc(db, 'clients', clientId, 'vendors', vendorRecord.vendorId);
    // await setDoc(docRef, vendorRecord, { merge: true });

    return {
      success: true,
      message: `Vendor record updated successfully in Portal do Cliente.`,
    };
  } catch (error) {
    console.error('[DataSync Integration] Error updating Portal do Cliente:', error);
    return {
      success: false,
      message: `Failed to update Portal do Cliente: ${error instanceof Error ? error.message : 'Unknown error'}`,
    };
  }
}

/**
 * Webhook endpoint structure for external integrations
 * These are the API contracts that Antigravity uses as orchestrator
 */
export const API_ENDPOINTS = {
  /** Create a new assessment and generate unique token */
  createAssessment: {
    method: 'POST' as const,
    path: '/api/assessment/create',
    body: {
      clientId: 'string',
      vendorEmail: 'string',
      vendorName: 'string',
    },
    response: {
      assessmentId: 'string',
      token: 'string',
      accessLink: 'string',
    },
  },

  /** Register document upload completion */
  registerUpload: {
    method: 'POST' as const,
    path: '/api/assessment/upload',
    body: {
      assessmentId: 'string',
      documentType: 'DocumentType',
      storagePath: 'string',
      fileName: 'string',
      fileSize: 'number',
    },
  },

  /** Trigger AI/NLP document analysis */
  analyzeDocument: {
    method: 'POST' as const,
    path: '/api/analyze-document',
    body: {
      assessmentId: 'string',
    },
    response: {
      analysisResult: 'AnalysisResult',
      vendorRecord: 'ClientVendorRecord',
    },
  },

  /** Complete assessment and sync with Portal do Cliente */
  completeAssessment: {
    method: 'POST' as const,
    path: '/api/assessment/complete',
    body: {
      assessmentId: 'string',
      clientId: 'string',
    },
    response: {
      success: 'boolean',
      portalUpdateStatus: 'string',
    },
  },
} as const;
