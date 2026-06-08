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
                    package_json: {
                        table: 'sys_module'
                        id: '98433b0422b4451095f0add3bcc74ae6'
                    }
                }
                composite: [
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '1155f581efac4c3ab415af151676d42f'
                        key: {
                            application_file: 'a8f6b3f39b2449ee876369e085ce30fc'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '129d1eb55707429d86d8678d16fb0401'
                        key: {
                            application_file: '7ee3b1b56f044cfb81411c6ecb1deb43'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: '2321258f2d9b4f6193e3f513fe4e7ae0'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--d755294a.js.map'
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
                        id: '6635fc54bcb94c80a3f3bab1fb9358a8'
                        deleted: true
                        key: {
                            application_file: 'adbfbf9c829d452b8526e8285e842407'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: '694067570a7046d6844beadc83bcd701'
                        key: {
                            application_file: 'b8191bd39f864feaa54e1c38b63259af'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: '82f8be395fba4491816d8546e1f6ad23'
                        key: {
                            application_file: 'f46f5b8cac4046d79fa34ccead24ac8c'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'a70a66864c4a4363b58cf9935652e8de'
                        key: {
                            application_file: '2321258f2d9b4f6193e3f513fe4e7ae0'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'a8f6b3f39b2449ee876369e085ce30fc'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--0afca503'
                        }
                    },
                    {
                        table: 'sys_ux_lib_asset'
                        id: 'adbfbf9c829d452b8526e8285e842407'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--003b9c7e.js.map'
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
                        table: 'sys_ux_lib_asset'
                        id: 'b8191bd39f864feaa54e1c38b63259af'
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--0afca503.js.map'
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
                        table: 'sys_ux_lib_asset'
                        id: 'c9387970839446bcb4a5f5ff8d700860'
                        deleted: true
                        key: {
                            name: 'sn_incident_manage/vendor-react-dom--003b9c7e'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'd657f3bfa769440aa838c1c1ffd881a1'
                        deleted: true
                        key: {
                            application_file: 'c9387970839446bcb4a5f5ff8d700860'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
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
                        table: 'sn_glider_source_artifact_m2m'
                        id: 'eca587e913964fcb84a670dcada72fca'
                        key: {
                            application_file: 'f919a331adbe4a8dbe2f5729bf6d3a53'
                            source_artifact: 'e7af19d42b664cf6a9a54f4f970247ca'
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
                        id: 'f919a331adbe4a8dbe2f5729bf6d3a53'
                        key: {
                            name: 'sn_incident_manage/vendor-@radix-ui-react-icons--d755294a'
                        }
                    },
                ]
            }
        }
    }
}
