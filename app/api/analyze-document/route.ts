import { NextResponse } from 'next/server';
import { generateMockAnalysis } from '@/lib/nlp-analyzer';
import { buildClientVendorRecord, updatePortalDoCliente } from '@/lib/portal-integration';

/**
 * POST /api/analyze-document
 * 
 * Trigger endpoint for the AI/NLP document analysis pipeline.
 * 
 * In production, this endpoint would:
 * 1. Receive the assessmentId
 * 2. Fetch documents from Firebase Storage
 * 3. Extract text with pdf-parse or Google Document AI
 * 4. Run NLP analysis against LGPD compliance patterns
 * 5. Calculate Risk Score using the scoring engine
 * 6. Save results to Firestore
 * 7. Update Portal do Cliente
 * 
 * Currently runs in mock/demo mode.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { assessmentId, clientId, vendorName, sector } = body;

    if (!assessmentId) {
      return NextResponse.json(
        { error: 'assessmentId is required' },
        { status: 400 }
      );
    }

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Run NLP analysis (mock mode)
    const analysisResult = generateMockAnalysis();

    // Build vendor record for Portal do Cliente
    const vendorRecord = buildClientVendorRecord(
      `vendor-${assessmentId}`,
      vendorName || 'Empresa Demo',
      sector || 'Tecnologia',
      analysisResult
    );

    // Update Portal do Cliente (mock mode)
    const syncResult = await updatePortalDoCliente(
      clientId || 'client-001',
      vendorRecord
    );

    return NextResponse.json({
      success: true,
      assessmentId,
      analysisResult: {
        overallScore: analysisResult.overallScore,
        riskLevel: analysisResult.riskLevel,
        analyzedAt: analysisResult.analyzedAt,
        categorySummary: {
          lgpdCompliance: `${analysisResult.categories.lgpdCompliance.score}/${analysisResult.categories.lgpdCompliance.maxScore}`,
          slaPolicies: `${analysisResult.categories.slaPolicies.score}/${analysisResult.categories.slaPolicies.maxScore}`,
          securityProtocols: `${analysisResult.categories.securityProtocols.score}/${analysisResult.categories.securityProtocols.maxScore}`,
          dpoNomination: `${analysisResult.categories.dpoNomination.score}/${analysisResult.categories.dpoNomination.maxScore}`,
        },
        criticalGaps: analysisResult.criticalGaps,
        recommendations: analysisResult.recommendations,
      },
      vendorRecord,
      portalSync: syncResult,
    });
  } catch (error) {
    console.error('[API] analyze-document error:', error);
    return NextResponse.json(
      { error: 'Internal server error during analysis' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/analyze-document
 * Returns API documentation
 */
export async function GET() {
  return NextResponse.json({
    endpoint: '/api/analyze-document',
    method: 'POST',
    description: 'Trigger AI/NLP document analysis for vendor assessment',
    body: {
      assessmentId: 'string (required)',
      clientId: 'string (optional, defaults to client-001)',
      vendorName: 'string (optional)',
      sector: 'string (optional)',
    },
    response: {
      success: 'boolean',
      analysisResult: 'AnalysisResult object',
      vendorRecord: 'ClientVendorRecord for Portal do Cliente',
      portalSync: 'Sync status with Portal do Cliente',
    },
    documentation: 'https://datasync.com/docs/api/analyze-document',
    version: 'v3.0',
  });
}
