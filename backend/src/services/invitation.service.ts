import type { ServiceSchema } from 'moleculer';
import { arrayOf, PodActivitiesHandlerMixin } from '@activitypods/agent';

// The activities are compacted with the ActivityStreams context only
const MAID = 'https://mutual-aid.app/ns/core#';
const PAIR_LABEL = 'http://virtual-assembly.org/ontologies/pair#label';

const TITLES = {
  offer: {
    en: `{{{emitterProfile.vcard:given-name}}} shared an offer with you`,
    fr: `{{{emitterProfile.vcard:given-name}}} vous a partagé une offre`
  },
  request: {
    en: `{{{emitterProfile.vcard:given-name}}} shared a request with you`,
    fr: `{{{emitterProfile.vcard:given-name}}} vous a partagé une demande`
  },
  announcement: {
    en: `{{{emitterProfile.vcard:given-name}}} shared an announcement with you`,
    fr: `{{{emitterProfile.vcard:given-name}}} vous a partagé une annonce`
  }
};

const getLabel = (object: any) => {
  const label = arrayOf(object?.[PAIR_LABEL])[0];
  return typeof label === 'string' ? label : (label?.['@value'] ?? '');
};

const shareHandler = (type: string, kind: keyof typeof TITLES) => ({
  match: {
    type: 'Announce',
    object: { type: MAID + type }
  },
  // Comments are notified by the Pod of their author, like any message (see useComments)
  async onEmit(this: any, ctx: any, activity: any) {
    for (const recipientUri of arrayOf(activity.to)) {
      await ctx.call('pod-notifications.send', {
        template: {
          title: TITLES[kind],
          content: '{{{label}}}',
          actions: [
            {
              caption: { en: 'View', fr: 'Voir' },
              link: `/annonces/${kind}/{{encodeUri activity.object.id}}`
            }
          ]
        },
        activity,
        label: getLabel(activity.object),
        context: activity.object.id,
        recipientUri
      });
    }
  }
});

const InvitationService: ServiceSchema = {
  name: 'invitation',
  mixins: [PodActivitiesHandlerMixin],
  activities: {
    shareOffer: shareHandler('Offer', 'offer'),
    shareRequest: shareHandler('Request', 'request'),
    shareAnnouncement: shareHandler('Announcement', 'announcement')
  }
};

export default InvitationService;
