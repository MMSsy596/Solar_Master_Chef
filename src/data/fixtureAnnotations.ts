import type { StepSidecarAnnotation } from '../domain/schedule';

export const fixtureAnnotations: Record<string, Record<string, StepSidecarAnnotation>> = {
  'fixture-egg-tomato': {
    'step-prep-egg': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-prep-tomato': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-cook-egg': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
    'step-cook-tomato': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-mustard-soup': {
    'step-prep-meat': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-prep-mustard': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-cook-soup': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-shrimp-tomato-soup': {
    'step-prep-shrimp': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-saute-tomato': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
    'step-boil-shrimp-soup': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-tofu-tomato': {
    'step-fry-tofu': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
    'step-make-tomato-sauce': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
    'step-simmer-tofu-sauce': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-minced-pork-pumpkin-soup': {
    'step-prep-pumpkin': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-saute-mince': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
    'step-cook-pumpkin-soup': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-stir-fried-water-spinach': {
    'step-prep-spinach': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-stir-fry-spinach': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-katuk-minced-pork-soup': {
    'step-prep-katuk': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-cook-katuk-soup': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-beef-kho': {
    'step-prep-beef-kho': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-sear-beef-kho': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
    'step-braise-beef-kho': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 80, evidenceRef: 'sys' },
  },
  'fixture-beef-luc-lac': {
    'step-prep-luc-lac': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-fry-potato': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
    'step-sear-luc-lac': { stage: 'cook', handlingType: 'cooked', evidenceRef: 'sys' },
  },
  'fixture-lemongrass-tea': {
    'step-brew-tea-sa': { stage: 'cook', handlingType: 'neutral', passiveMinutes: 10, evidenceRef: 'sys' },
    'step-mix-tea': { stage: 'prep', handlingType: 'neutral', evidenceRef: 'sys' },
  },
  'fixture-beef-pho': {
    'step-prep-pho-broth': { stage: 'prep', handlingType: 'raw', evidenceRef: 'sys' },
    'step-simmer-pho-broth': { stage: 'cook', handlingType: 'cooked', passiveMinutes: 180, evidenceRef: 'sys' },
    'step-assemble-pho': { stage: 'serve', handlingType: 'cooked', evidenceRef: 'sys' },
  }
};
