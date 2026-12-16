import type { ServiceSchema } from 'moleculer';
import { arrayOf, compactJson, matchActivity, PodActivitiesHandlerMixin, type Fetcher } from '@activitypods/agent';

// Takes precedence over the context of the Pod provider, which may not know these prefixes
const JSON_CONTEXT = {
  maid: 'https://mutual-aid.app/ns/core#',
  pair: 'http://virtual-assembly.org/ontologies/pair#'
};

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
  const label = arrayOf(object?.['pair:label'])[0];
  return typeof label === 'string' ? label : (label?.['@value'] ?? '');
};

const shareHandler = (type: string, kind: keyof typeof TITLES) => ({
  async match(activity: any, fetcher: Fetcher) {
    const result = await matchActivity({ type: 'Announce' }, activity, fetcher);
    if (!result.match) return result;
    let { object } = result.dereferencedActivity;
    if (typeof object === 'string') object = await fetcher(object);
    if (!object) return { match: false, dereferencedActivity: result.dereferencedActivity };
    object = await compactJson(object, JSON_CONTEXT);
    return {
      match: arrayOf(object.type).includes(`maid:${type}`),
      dereferencedActivity: { ...result.dereferencedActivity, object }
    };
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
