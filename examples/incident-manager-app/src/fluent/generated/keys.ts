import '@servicenow/sdk/global'

declare global {
    namespace Now {
        namespace Internal {
            interface Keys extends KeysRegistry {
                explicit: {
                    bom_json: {
                        table: 'sys_module'
                        id: '35221c0a26304aad93097d16ac3955a7'
                    }
                    'incident-probe-abort-declarative': {
                        table: 'sys_script'
                        id: '89350740532a43198deb551a86923446'
                    }
                    'incident-probe-abort-delete': {
                        table: 'sys_script'
                        id: '287e1497fc9748fe86bc670c960a0295'
                    }
                    'incident-probe-async': {
                        table: 'sys_script'
                        id: 'be42c43f67094fe2874a77150b67ab9b'
                    }
                    'incident-probe-mutate': {
                        table: 'sys_script'
                        id: '30f0d8f47aee4de6a2a9a929ab62ebfd'
                    }
                    'node_modules/@servicenow/nui-react/dist/NowList.css': {
                        table: 'sys_ux_theme_asset'
                        id: 'fa51532c04574e91b28a6a3b5c387a0b'
                    }
                    'node_modules/@servicenow/nui-react/dist/NowListFilters.css': {
                        table: 'sys_ux_theme_asset'
                        id: 'bc011bb10f044e44a3b1553505d39be8'
                    }
                    package_json: {
                        table: 'sys_module'
                        id: '98433b0422b4451095f0add3bcc74ae6'
                    }
                    'src_server_business-rules_incident-probes_ts': {
                        table: 'sys_module'
                        id: '693149124c9e4663a66fc8e8064157be'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '129d1eb55707429d86d8678d16fb0401'
                        key: {
                            application_file: '7ee3b1b56f044cfb81411c6ecb1deb43'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '2f6f91e41b394146b4cb46bca54d0655'
                        key: {
                            application_file: 'ca2c126074ed4a378a13b615f53589b3'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '43b2b9864c9545759810f8a938dd3fd0'
                        key: {
                            application_file: '733423560e2840de9458c29b3144bde0'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '52e874b38c434304b4e83eeb3dcda48d'
                        key: {
                            application_file: '8202a7887db0446f95f5f1a032ca74db'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '653395709c944a15a1d64515032998b5'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--d7515514'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '72ce39a5d4f04e528200490cb2f20891'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--c0c01dd7'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '733423560e2840de9458c29b3144bde0'
                        key: {
                            name: 'sn_incident_manage/vendor-lodash--3b5a3103'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '7ee3b1b56f044cfb81411c6ecb1deb43'
                        key: {
                            name: 'sn_incident_manage/main.js.map'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '8202a7887db0446f95f5f1a032ca74db'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--c0c01dd7.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '82f8be395fba4491816d8546e1f6ad23'
                        key: {
                            application_file: 'f46f5b8cac4046d79fa34ccead24ac8c'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '877c91721f0140a088fc28cd4677c196'
                        key: {
                            application_file: '72ce39a5d4f04e528200490cb2f20891'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '9a4fc829fd5f4a1aa9da59480ec93b08'
                        key: {
                            application_file: '653395709c944a15a1d64515032998b5'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a58d2aab6f474a22804d06f8e83d15da'
                        key: {
                            application_file: 'fec95af49ae643748faec7d6bdac9807'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'af6a2d9eb40c4d959a5c79cf279d3e88'
                        key: {
                            name: 'sn_incident_manage/index.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'c12a6c2ba1c6434197b858f64ad90422'
                        key: {
                            application_file: 'd20c4ae7e3df4a268bd13bdfa9514b18'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ui_page'
                        id: 'ca2c126074ed4a378a13b615f53589b3'
                        key: {
                            endpoint: 'sn_incident_manage_incident_manager.do'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'd20c4ae7e3df4a268bd13bdfa9514b18'
                        key: {
                            name: 'sn_incident_manage/vendor-lodash--3b5a3103.js.map'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact'
                        id: 'e7af19d42b664cf6a9a54f4f970247ca'
                        key: {
                            name: 'sn_incident_manage_incident_manager.do - BYOUI Files'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'e9752d8b29e24220a0bde44bfab46fb3'
                        key: {
                            name: 'sn_incident_manage/index'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'f46f5b8cac4046d79fa34ccead24ac8c'
                        key: {
                            name: 'sn_incident_manage/main'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'fec95af49ae643748faec7d6bdac9807'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--d7515514.js.map'
                        }
                    },
                ]
            }
        }
    }
}
