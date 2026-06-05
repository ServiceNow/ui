import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import playgroundPage from '../../client/index.html'

UiPage({
    $id: Now.ID['playground-page'],
    endpoint: 'x_snc_nsu_play_now.do',
    description: '@servicenow/now-schema-ui playground (live JSX + JSON editing against the instance).',
    category: 'general',
    html: playgroundPage,
    direct: true,
})
