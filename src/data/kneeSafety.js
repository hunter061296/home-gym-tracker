import { exerciseKey } from '../utils/sets'

// Knee guidance for ACL mode. Nothing is ever labelled "safe": an exercise is
// either high load ('avoid'), worth checking first ('check'), or untagged.
// This is general guidance, not medical advice.
const TAGS = {
  'goblet squat box squat style': 'check',
  'dumbbell squat to a bench': 'check',
  'calf press on the leg press machine': null,
}

const AVOID = /\b(squats?|lunges?|jump(s|ing)?|hops?|burpees?|pistols?|skaters?)\b/
const CHECK = /\b(leg press|leg extensions?|step ups?|cleans?|snatch(es)?|jerks?|thrusters?|run|running|stair climber)\b/

export function kneeTag(exercise) {
  const key = exerciseKey(exercise)
  if (key in TAGS) return TAGS[key]
  if (AVOID.test(key)) return 'avoid'
  return CHECK.test(key) ? 'check' : null
}
