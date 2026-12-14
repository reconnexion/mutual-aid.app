import { authProvider as apAuthProvider, dataProvider as apDataProvider } from '@activitypods/refine-providers';
import urlJoin from '../utils/urlJoin';
import { CLIENT_ID, SHAPE_REPOSITORY_URL } from '../config/env';
import { JSON_CONTEXT } from '../config/jsonld';

export const authProvider = apAuthProvider({
  clientId: CLIENT_ID,
  // `AntdBackgroundChecks` (see `components/AppShell.tsx`) already polls the app status and
  // covers the re-consent case, no need for the auth provider's own poll on top of it.
  appStatusCheckInterval: false
});

/** Resources living on the logged-in user's own Pod. `offer`/`request` are already defined on
 *  the shared shape repository — we reuse the type, with the same properties as the previous
 *  version of L'Entraide plus an embedded `as:location` (see `types.ts`). Ads shared with the user land here automatically: the
 *  Pod provider's `announcer` service attaches an `Announce`d resource straight into the
 *  recipient's own `offer`/`request` container, so a plain `getList` picks it up. */
export const dataProvider = apDataProvider({
  authProvider,
  jsonContext: JSON_CONTEXT,
  resources: {
    offer: {
      shapeTreeUri: urlJoin(SHAPE_REPOSITORY_URL, 'shapetrees/maid/Offer')
    },
    request: {
      shapeTreeUri: urlJoin(SHAPE_REPOSITORY_URL, 'shapetrees/maid/Request')
    },
    announcement: {
      shapeTreeUri: urlJoin(SHAPE_REPOSITORY_URL, 'shapetrees/maid/Announcement')
    },
    profile: {
      shapeTreeUri: urlJoin(SHAPE_REPOSITORY_URL, 'shapetrees/as/Profile')
    },
    location: {
      shapeTreeUri: urlJoin(SHAPE_REPOSITORY_URL, 'shapetrees/vcard/Location')
    }
  }
});
