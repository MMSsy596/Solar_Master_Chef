import type { StepSidecarAnnotation } from '../../src/domain/schedule.ts';

/**
 * Explicit candidate step sidecar metadata (stage, food-safety handlingType, passiveMinutes)
 * mapped deterministically by exact `(recipeId, stepId)` without text heuristics.
 * Promoted with QA reviewer attribution only after passing Editorial Publication Gate.
 */
export const SEED_CANDIDATE_STEP_ANNOTATIONS: Readonly<
  Record<string, Readonly<Record<string, StepSidecarAnnotation>>>
> = {
  'dish-thit-kho-trung': {
    'step-prep-pork-egg': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 10 },
    'step-sear-pork': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-braise-pork-egg': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 30 },
  },
  'dish-ga-rang-gung': {
    'step-prep-chicken-ginger': { stage: 'prep', handlingType: 'raw', passiveMinutes: 0 },
    'step-fry-ginger-chicken': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-simmer-chicken': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 12 },
  },
  'dish-bo-xao-hanh-tay': {
    'step-prep-beef': { stage: 'prep', handlingType: 'raw', passiveMinutes: 10 },
    'step-prep-onion': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-stir-fry-beef': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-stir-fry-combine': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-canh-chua-tom': {
    'step-prep-shrimp': { stage: 'prep', handlingType: 'raw', passiveMinutes: 0 },
    'step-saute-tomato': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-boil-shrimp-soup': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-dau-phu-sot-ca': {
    'step-fry-tofu': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-make-tomato-sauce': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-simmer-tofu-sauce': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 5 },
  },
  'dish-canh-bi-do-thit-bam': {
    'step-prep-pumpkin': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-saute-mince': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-cook-pumpkin-soup': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 10 },
  },
  'dish-rau-muong-xao-toi': {
    'step-prep-spinach': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-stir-fry-spinach': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-canh-rau-ngot-thit-bam': {
    'step-prep-katuk': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-cook-katuk-soup': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-bo-kho': {
    'step-prep-beef-kho': { stage: 'prep', handlingType: 'raw', passiveMinutes: 30 },
    'step-sear-beef-kho': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-braise-beef-kho': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 80 },
  },
  'dish-bo-luc-lac': {
    'step-prep-luc-lac': { stage: 'prep', handlingType: 'raw', passiveMinutes: 15 },
    'step-fry-potato': { stage: 'cook', handlingType: 'neutral', passiveMinutes: 0 },
    'step-sear-luc-lac': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'drink-tra-chanh-sa': {
    'step-brew-tea-sa': { stage: 'cook', handlingType: 'neutral', passiveMinutes: 10 },
    'step-mix-tea': { stage: 'serve', handlingType: 'neutral', passiveMinutes: 0 },
  },
  'dish-pho-bo': {
    'step-prep-pho-broth': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-simmer-pho-broth': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 180 },
    'step-assemble-pho': { stage: 'serve', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-ca-kho-to': {
    'step-prep-fish': { stage: 'prep', handlingType: 'raw', passiveMinutes: 15 },
    'step-braise-fish': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 20 },
  },
  'dish-trung-chien-ca-chua': {
    'step-prep-egg-tomato': { stage: 'prep', handlingType: 'raw', passiveMinutes: 0 },
    'step-fry-egg-tomato': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-chao-ga': {
    'step-boil-chicken-stock': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 20 },
    'step-simmer-congee': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 30 },
  },
  'dish-xoi-dau-xanh': {
    'step-soak-rice-bean': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 240 },
    'step-steam-sticky-rice': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 30 },
  },
  'dish-cai-ngot-xao-toi': {
    'step-prep-choy-sum': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-fry-choy-sum': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-trung-luoc': {
    'step-boil-egg-soft': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 8 },
  },
  'dish-muc-xao-chua-ngot': {
    'step-prep-squid': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-prep-veg': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-stir-fry-squid': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-suon-xao-chua-ngot': {
    'step-prep-ribs': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 5 },
    'step-fry-ribs': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-glaze-ribs': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-canh-kho-qua-nhoi-thit': {
    'step-prep-bitter-melon': { stage: 'prep', handlingType: 'raw', passiveMinutes: 10 },
    'step-stuff-bitter-melon': { stage: 'prep', handlingType: 'raw', passiveMinutes: 0 },
    'step-simmer-soup': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 20 },
  },
  'dish-bo-cuon-la-lot': {
    'step-prep-filling': { stage: 'prep', handlingType: 'raw', passiveMinutes: 10 },
    'step-wrap-lolot': { stage: 'prep', handlingType: 'raw', passiveMinutes: 0 },
    'step-sear-lolot': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
  'dish-ga-nau-nam': {
    'step-prep-mushroom-lotus': { stage: 'prep', handlingType: 'raw', passiveMinutes: 20 },
    'step-sear-chicken': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-simmer-stew': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 35 },
  },
  'dish-canh-cua-mong-toi': {
    'step-strain-crab': { stage: 'prep', handlingType: 'neutral', passiveMinutes: 0 },
    'step-cook-crab-cake': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
    'step-add-spinach': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 0 },
  },
};
