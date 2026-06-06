import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import showcasePage from '../../client/index.html'

UiPage({
    $id: Now.ID['component-showcase-page'],
    endpoint: 'x_snc_nsu_show_now.do',
    description: 'Showcase of every @servicenow/now-schema-ui-react primitive on a single page.',
    category: 'general',
    html: showcasePage,
    direct: true,
})
