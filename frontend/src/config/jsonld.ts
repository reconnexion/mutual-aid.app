/** Context of what is posted to the Pods and of what is read from them. The term definitions are
 *  those published by the SemApps server of the previous versions. */
export const JSON_CONTEXT = [
  'https://www.w3.org/ns/activitystreams',
  {
    maid: 'https://mutual-aid.app/ns/core#',
    pair: 'http://virtual-assembly.org/ontologies/pair#',
    vcard: 'http://www.w3.org/2006/vcard/ns#',
    dc: 'http://purl.org/dc/terms/',
    apods: 'http://activitypods.org/ns/core#',
    interop: 'http://www.w3.org/ns/solid/interop#',
    xsd: 'http://www.w3.org/2001/XMLSchema#',
    'maid:offerOfResourceType': { '@type': '@id' },
    'maid:requestOfResourceType': { '@type': '@id' },
    'maid:expirationDate': { '@type': 'xsd:dateTime' },
    'pair:hasType': { '@type': '@id' },
    'pair:depictedBy': { '@type': '@id' },
    'dc:creator': { '@type': '@id' },
    'dc:created': { '@type': 'xsd:dateTime' },
    'vcard:hasGeo': { '@type': '@id' },
    'vcard:hasAddress': { '@type': '@id' },
    'vcard:photo': { '@type': '@id' },
    'apods:announcers': { '@type': '@id' },
    'apods:announces': { '@type': '@id' }
  }
];

/** The Pod's own `setRightsHandler` grants read access matching an activity's `to`/`cc` the
 *  moment it's posted through the creator's own outbox session — including public read when
 *  this URI is addressed. Comments/likes on an ad need this: addressing `to` with only the ad's
 *  creator grants nothing to anyone else, which is a no-op when the creator is commenting/liking
 *  their own ad (self-addressed). */
export const AS_PUBLIC = 'https://www.w3.org/ns/activitystreams#Public';
