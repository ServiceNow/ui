import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import listFormPage from '../../client/index.html'

UiPage({
    $id: Now.ID['list-form-page'],
    endpoint: 'x_snc_nsu_lf_now.do',
    description: 'Browse any table with <NowList>, drill into a row with <NowSchemaForm>.',
    category: 'general',
    html: listFormPage,
    direct: true,
})
