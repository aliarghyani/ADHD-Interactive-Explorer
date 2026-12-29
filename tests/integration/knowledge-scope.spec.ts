import { describe, expect, it } from 'vitest'
import { buildBehaviourDetail } from '../../features/behaviour-explorer/model'
import { buildContextDetail } from '../../features/context-feedback/model'
import { buildEvidenceDetail, buildEvidenceIndex } from '../../features/evidence/model'
import { buildSemanticRelationshipModel } from '../../features/system-map/semantic-browser'
import { systemMapRepository as repository } from '../../features/system-map/knowledge'
import { stressScope, stressEdgeNote } from '../../knowledge/candidates/03h'
import { DomainLocalization } from '../../localization'
import { SafetyAccess } from '../../safety'

const review = process.env.ADHD_REVIEW_KNOWLEDGE === '1'
const localization = new DomainLocalization(repository)
const safety = new SafetyAccess(repository)
const edgeId = 'EDGE_CTX2_REG2_MODULATES'
const evidenceId = 'EVID_STRESS_CONTEXT'
const expectedIds = ['CM_CTX2_BEH4_REG2', 'CM_CTX2_BEH5_REG2', 'PATH_BEH4_STRESS', 'PATH_BEH5_STRESS']

it('keeps the approved source chain and the two construct-level second steps', () => {
  expect(repository.getEdge(edgeId)).toMatchObject({
    sourceId: 'CTX2', targetId: 'REG2', relationshipType: 'MODULATES', supportClassification: 'direct',
    evidenceIds: [evidenceId, 'EVID_WORKING_MEMORY'],
  })
  expect(repository.getEvidence(evidenceId)).toMatchObject({
    level: 'Moderate', sourceIds: ['SRC_SHIELDS_STRESS_META_2016', 'SRC_NIMH_ADHD_2024'],
  })
  expect(repository.getSource('SRC_SHIELDS_STRESS_META_2016').doi).toBe('10.1016/j.neubiorev.2016.06.038')
  expect(repository.sources.some(source => source.doi === '10.1037/bul0000193')).toBe(false)
  for (const id of ['BEH4', 'BEH5']) {
    expect(repository.getEdge(`EDGE_REG2_${id}_CONTRIBUTES_TO`).supportClassification).toBe('construct-level')
  }
})

describe.each(['fa', 'en'] as const)('03H %s', (locale) => {
  const scope = stressScope[locale]!
  it('retains the shared record in the index, feedback loop and all relationship previews', () => {
    const record = repository.getEvidence(evidenceId)
    const index = buildEvidenceIndex(repository).find(item => item.id === evidenceId)
    const detail = buildEvidenceDetail(repository, safety, evidenceId, locale)!
    expect(index?.summary).toBe(record.summary)
    expect(detail.limitations).toEqual(record.limitations)
    expect(detail.sources.map(source => source.id)).toEqual(record.sourceIds)
    const context = buildContextDetail(repository, localization, safety, 'CTX2', locale)!
    const loop = context.feedbackLoops.find(item => item.id === 'LOOP_FUNCTIONAL_DIFFICULTY_STRESS')!
    expect(loop.returningRelationships.some(edge => edge.id === edgeId)).toBe(false)
    expect(loop.evidenceEntry.evidence.find(item => item.id === evidenceId)?.summary).toBe(record.summary)
    const previews = context.mappings.flatMap(item => [item.contextEvidence, item.behaviourEvidence])
    for (const entry of [...previews, loop.evidenceEntry]) {
      if (entry.edgeId !== edgeId) expect(stressEdgeNote(entry.edgeId, locale, true)).toBeUndefined()
    }
  })

  it('limits the proposal to the four explanations and one edge in either direction', () => {
    expect(Object.keys(scope.explanations).sort()).toEqual(expectedIds)
    expect(scope.support).toContain(locale === 'fa' ? 'فقط به استرس حاد' : 'only acute stress')
    expect(scope.role).toContain(locale === 'fa' ? 'فرضیه' : 'hypothesis')
    expect(scope.boundary).toContain(locale === 'fa' ? 'خوشایند یا ناخوشایند' : 'pleasant or unpleasant')
    expect(scope.boundary).toContain(locale === 'fa' ? 'ارتباطشان با تکلیف' : 'relevant it is to the task')
    expect(scope.finding).toContain(locale === 'fa' ? 'به‌طور میانگین' : 'On average')
    expect(scope.finding).toContain(locale === 'fa' ? 'واکنش یک فرد را پیش‌بینی نمی‌کنند' : 'cannot predict an individual response')
    expect(scope.caution).toContain(locale === 'fa' ? 'شواهد مداخله‌ای مستقیم ارائه نمی‌کنند' : 'no direct intervention evidence')
    expect(scope.references.boundary.href).toBe('https://pubmed.ncbi.nlm.nih.gov/31021136/')
    const scoped = repository.nodes.flatMap(({ id }) => {
      const model = buildSemanticRelationshipModel(repository, localization, id, locale)
      return [...model.incoming, ...model.outgoing].filter(item => item.supportNote).map(item => {
        expect(item.supportNote).toContain(scope.support)
        expect(item.supportClassification).toBe('direct')
        return [id, item.edgeId]
      })
    })
    expect(scoped).toEqual(review ? [['CTX2', edgeId], ['REG2', edgeId]] : [])
    expect(stressEdgeNote('EDGE_CTX2_REG1_MODULATES', locale)).toBeUndefined()
    expect(stressEdgeNote(edgeId, locale, true)).toContain(scope.limitation)
  })

  it('compares every pathway and mapping to the reviewed locale and retains all cautions', () => {
    const paths = repository.behaviours.flatMap(({ behaviourId }) =>
      buildBehaviourDetail(repository, localization, safety, behaviourId, locale)!.pathways)
    const mappings = repository.nodes.filter(n => n.category === 'context').flatMap(({ id }) =>
      buildContextDetail(repository, localization, safety, id, locale)!.mappings)
    expect(new Set(mappings.map(item => item.contextEvidence.id)).size).toBe(mappings.length)
    const changed: string[] = []
    for (const item of [...paths, ...mappings]) {
      const original = localization.getContent(item.id, locale).fields
      const proposal = review && expectedIds.includes(item.id)
      if (item.explanation !== original.explanation) changed.push(item.id)
      expect(item.explanation).toBe(proposal ? scope.explanations[item.id] : original.explanation)
      if ('scientificCaution' in item) {
        expect(item.scientificCaution).toContain(original.scientificCaution)
        expect(item.reviewStatus).toBe(proposal ? scope.status : undefined)
        if (proposal) {
          expect(item.scientificCaution).toContain(scope.caution)
          expect(item.evidenceEntries[0]?.edgeId).toBe(edgeId)
        }
      } else if (proposal) {
        expect(item.role).toBe('increases-demand')
        expect(item.roleNote).toContain(scope.role)
        expect(item.contextEvidence.edgeId).toBe(edgeId)
      } else {
        expect(item.roleNote).toBeUndefined()
      }
    }
    expect(changed.sort()).toEqual(review ? expectedIds : [])
  })
})
