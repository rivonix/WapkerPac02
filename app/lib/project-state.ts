import { normalizeOpenPackDefinition } from '@/packages/packaging-format/src';
import type { ArtworkPlacement, FoldState, Hinge, MaterialSystem, OpenPackDefinition, PrintFinishMask, RscParameters, ViewState } from '@/packages/packaging-format/src';
import { generateTemplate, templateById } from '@/packages/templates';

export type HingeOverrides = Record<string, Partial<Pick<Hinge, 'direction' | 'targetAngle' | 'sequence' | 'parentPanelId'>>>;
export type ProjectDomainState = {
  templateId: string;
  parameters: RscParameters;
  artwork: ArtworkPlacement[];
  finishMasks?: PrintFinishMask[];
  hingeOverrides: HingeOverrides;
  material: MaterialSystem;
  foldState: FoldState;
  viewState: ViewState;
};

export function createInitialProject(templateId = 'template:rsc:v3', parameters?: RscParameters): ProjectDomainState {
  const template = templateById(templateId) ?? templateById('template:rsc:v3')!;
  return domainFromDefinition(generateTemplate(template.id, parameters ?? template.defaultParameters));
}

export function domainFromDefinition(value: unknown): ProjectDomainState {
  const legacy = !value || typeof value !== 'object' || (value as { schemaVersion?: string }).schemaVersion !== '1.1.0';
  const definition = normalizeOpenPackDefinition(value);
  const requestedTemplateId = definition.metadata.templateId ?? definition.id; const templateId = templateById(requestedTemplateId)?.generate ? requestedTemplateId : 'template:rsc:v3';
  const defaults = generateTemplate(templateId, definition.parameters);
  const generatorChanged = definition.metadata.generator !== defaults.metadata.generator;
  const defaultHinges = new Map(defaults.hinges.map((hinge) => [hinge.id, hinge]));
  const hingeOverrides: HingeOverrides = {};
  for (const hinge of legacy ? [] : definition.hinges) {
    const base = defaultHinges.get(hinge.id);
    if (!base) continue;
    const override: HingeOverrides[string] = {};
    if (base.direction !== hinge.direction) override.direction = hinge.direction;
    if (base.targetAngle !== hinge.targetAngle) override.targetAngle = hinge.targetAngle;
    if (!generatorChanged && base.sequence !== hinge.sequence) override.sequence = hinge.sequence;
    if (base.parentPanelId !== hinge.parentPanelId) override.parentPanelId = hinge.parentPanelId;
    if (Object.keys(override).length) hingeOverrides[hinge.id] = override;
  }
  const foldState = generatorChanged ? { ...definition.foldState, progress: 1, staged: defaults.foldState.staged } : definition.foldState;
  const cameraWasLegacyDefault = definition.viewState.camera.orbitX === -28 && definition.viewState.camera.orbitY === -34 && definition.viewState.camera.zoom === 1 && definition.viewState.camera.panX === 0 && definition.viewState.camera.panY === 0;
  const viewState = generatorChanged && cameraWasLegacyDefault ? { ...definition.viewState, camera: defaults.viewState.camera } : definition.viewState;
  return { templateId, parameters: definition.parameters, artwork: definition.artwork, finishMasks: definition.finishMasks, hingeOverrides, material: definition.material, foldState, viewState };
}

export function definitionFromDomain(state: ProjectDomainState): OpenPackDefinition {
  return generateTemplate(state.templateId, state.parameters, { artwork: state.artwork, finishMasks: state.finishMasks, hingeOverrides: state.hingeOverrides, material: state.material, foldState: state.foldState, viewState: state.viewState });
}

export function updateHingeOverride(state: ProjectDomainState, hingeId: string, patch: HingeOverrides[string]): ProjectDomainState {
  return { ...state, hingeOverrides: { ...state.hingeOverrides, [hingeId]: { ...state.hingeOverrides[hingeId], ...patch } } };
}
