/**
 * Crisis Detection & Emergency Resources
 * Detects distress signals and provides immediate help resources
 */

export const CRISIS_KEYWORDS = {
  suicide: [
    'suicide', 'suicidal', 'kill myself', 'killing myself', 'end it all', 'end my life', 
    'want to die', 'wanna die', 'wish i was dead', 'better off dead', 'no reason to live',
    'should die', 'going to die', 'gonna die', 'die', 'dying', 'death', 'dead',
    'take my life', 'end myself', 'not worth living', 'life is not worth', 'no point living',
    'nothing to live for', 'end everything', 'give up on life', 'tired of living'
  ],
  selfHarm: ['hurt myself', 'cut myself', 'self harm', 'self-harm', 'harm myself', 'cutting', 'bleeding'],
  severe: ['can\'t go on', 'give up', 'hopeless', 'worthless', 'nobody cares', 'no one cares'],
};

export const EMERGENCY_RESOURCES = {
  India: {
    name: 'AASRA - 24/7 Helpline',
    phone: '91-9820466726',
    text: 'Text support available',
    url: 'http://www.aasra.info/',
    additional: [
      { name: 'Vandrevala Foundation', phone: '1860-2662-345', url: 'https://www.vandrevalafoundation.com/' },
      { name: 'iCall', phone: '022-25521111', url: 'https://icallhelpline.org/' },
      { name: 'Sneha Foundation', phone: '044-24640050', url: 'https://snehaindia.org/' },
      { name: 'Roshni', phone: '040-66202000', url: 'http://www.roshnitrust.org/' },
    ],
  },
  global: {
    name: 'International Association for Suicide Prevention',
    phone: 'Visit website for local numbers',
    url: 'https://www.iasp.info/resources/Crisis_Centres/',
  },
  US: {
    name: '988 Suicide & Crisis Lifeline',
    phone: '988',
    text: 'Text "HELLO" to 741741',
    url: 'https://988lifeline.org/',
  },
  UK: {
    name: 'Samaritans',
    phone: '116 123',
    url: 'https://www.samaritans.org/',
  },
  Canada: {
    name: 'Talk Suicide Canada',
    phone: '1-833-456-4566',
    text: 'Text 45645',
    url: 'https://talksuicide.ca/',
  },
  Australia: {
    name: 'Lifeline',
    phone: '13 11 14',
    url: 'https://www.lifeline.org.au/',
  },
};

export const detectCrisis = (text) => {
  if (!text) return { isCrisis: false, severity: 'none' };

  const lowerText = text.toLowerCase();
  
  // Check for suicide indicators
  const suicideMatch = CRISIS_KEYWORDS.suicide.some(keyword => lowerText.includes(keyword));
  if (suicideMatch) {
    return {
      isCrisis: true,
      severity: 'critical',
      type: 'suicide',
      message: 'We detected that you might be in crisis. Please reach out for help immediately.',
    };
  }

  // Check for self-harm indicators
  const selfHarmMatch = CRISIS_KEYWORDS.selfHarm.some(keyword => lowerText.includes(keyword));
  if (selfHarmMatch) {
    return {
      isCrisis: true,
      severity: 'high',
      type: 'selfHarm',
      message: 'We\'re concerned about your safety. Please consider reaching out for support.',
    };
  }

  // Check for severe distress
  const severeMatch = CRISIS_KEYWORDS.severe.some(keyword => lowerText.includes(keyword));
  if (severeMatch) {
    return {
      isCrisis: true,
      severity: 'moderate',
      type: 'distress',
      message: 'You seem to be going through a really tough time. Support is available.',
    };
  }

  return { isCrisis: false, severity: 'none' };
};

export const getEmergencyResources = (country = 'India') => {
  return EMERGENCY_RESOURCES[country] || EMERGENCY_RESOURCES.India;
};

export const getAllEmergencyResources = () => {
  // Return India first, then others
  const entries = Object.entries(EMERGENCY_RESOURCES);
  const indiaEntry = entries.find(([country]) => country === 'India');
  const otherEntries = entries.filter(([country]) => country !== 'India');
  
  const result = [];
  if (indiaEntry) {
    result.push({ country: indiaEntry[0], ...indiaEntry[1] });
  }
  result.push(...otherEntries.map(([country, resource]) => ({
    country,
    ...resource,
  })));
  
  return result;
};
