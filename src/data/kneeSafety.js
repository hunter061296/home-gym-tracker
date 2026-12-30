import { exerciseKey } from '../utils/sets'

// Knee guidance for ACL mode. Nothing is ever labelled "safe": an exercise is
// either high load ('avoid'), worth checking first ('check'), or untagged.
// This is general guidance, not medical advice.
const TAGS = {
  'goblet squat box squat style': 'check',
  'dumbbell squat to a bench': 'check',
  'dumbbell step ups': 'check',
  'step up with knee raise': 'check',
  'dumbbell clean': 'check',
  'leg press': 'check',
  'leg extension': 'check',
  'leg extension machine': 'check',
}

// Fallback for exercises without their own tag, so a new squat is not missed.
const AVOID_PATTERN = /\b(squats?|lunges?|jump(s|ing)?|hops?|burpees?|pistols?|skaters?)\b/

export function kneeTag(exercise) {
  const key = exerciseKey(exercise)
  return TAGS[key] || (AVOID_PATTERN.test(key) ? 'avoid' : null)
}
