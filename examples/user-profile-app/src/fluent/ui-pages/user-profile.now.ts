import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import userProfilePage from '../../client/index.html'

UiPage({
    $id: Now.ID['user-profile-page'],
    endpoint: 'x_snc_nsu_examples_user_profile.do',
    description: 'User profile demo for @servicenow/now-schema-ui',
    category: 'general',
    html: userProfilePage,
    direct: true,
})
