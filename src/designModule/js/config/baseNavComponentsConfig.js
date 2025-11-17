/*
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2023-11-14 09:53:07
 */
import _ from 'lodash'
import getComponentConfig from '@/designModule/js/utils/getComponentConfig'
// 批量引入配置文件
import { setModules, dataModules } from '@/designModule/js/utils/configImport'
import { commonGet } from '@/utils/common-request'

// 生成基本配置
export function basicComponentsConfig(item) {
  return {
    option: _.cloneDeep(setModules[item.type]),
    ..._.cloneDeep(dataModules[item.type]),
    ...item
  }
}

export async function getNavBasicConfigList(organizationId) {
  const typeList = []
  let basicConfigList = []
  const params = {
    pageSize: 100,
    pageNum: 1,
    organizationId
  }
  await commonGet('designManage', 'getComponentsList', params).then(res => {
    if (res.code === 200) {
      const _data = res.result?.rows || []
      if (_data) {
        _data.forEach(item => {
          const obj = {}
          obj.navId = item.id
          obj.navCode = item.code
          obj.type = 'baseNav'
          obj.name = item.name
          obj.logoUrl = item.logoUrl
          obj.navType = item.type
          typeList.push(obj)
        })
        basicConfigList = typeList.map(item => {
          return { ...getComponentConfig(item.type), ...item }
        })

        basicConfigList = basicConfigList.map(item => {
          return basicComponentsConfig(item)
        })
        const param = {
          option: {
            data: null,
            displayOption: {
              dataAllocation: {
                enable: false
              }
            }
          },
          name: '默认空白导航栏',
          title: '导航',
          icon: '19nav',
          w: 24,
          h: 9,
          x: 0,
          y: 0,
          type: 'baseNav',
          z: 0,
          locked: false,
          group: '',
          code: null,
          showTitle: true,
          navTitle: false,
          version: '2023103001',
          contribution: false,
          titleConfig: {
            showMoreLogo: false
          },
          styleConfig: {
            styleActive: 0
          },
          dataSource: {
            dataSourceKey: '',
            businessKey: '',
            dimensionField: '',
            metricField: '',
            seriesField: '',
            dimensionFieldList: [],
            metricFieldList: [],
            seriesFieldList: [],
            serverPagination: false,
            pageSize: 10,
            params: {},
            dataSetType: '1',
            formCode: ''
          },
          customize: {
            backgroundColor: '#1a4350',
            showAside: true,
            logo: {
              src: '/img/logo.1a711406.png'
            },
            title: {
              text: '显示名称',
              fontSize: '24',
              fontWeight: '600',
              color: '#fff'
            },
            welcome: {
              text: '欢迎欢迎',
              fontSize: '12',
              fontWeight: '600',
              color: '#fff'
            }
          },
          inParams: [
            {
              name: '',
              code: ''
            }
          ],
          linkage: {
            action: {
              type: 'js',
              script: ''
            },
            components: []
          },
          filterList: [],
          dataFlag: false,
          navId: null,
          navCode: 'DH20240000000',
          logoUrl: null,
          navType: 0,
          config: {
            type: 'DH',
            code: 'DH20240000000',
            customize: {
              backgroundColor: 'rgba(46, 145, 249, 1)',
              backgroundType: 'color',
              backgroundImage: [],
              height: [180, 180, 180, 180],
              showAside: true,
              logo: [],
              title: {
                text: '默认显示名称',
                fontSize: '24',
                fontWeight: '400',
                color: '#fff'
              },
              welcome: {
                text: '默认欢迎语',
                fontSize: '14',
                fontWeight: '300',
                color: 'rgba(255, 255, 255, 1)'
              },
              textColor: 'rgba(255, 255, 255, 0.8)',
              menuColor: 'rgba(84, 92, 100, 1)',
              activeTextColor: 'rgba(255, 255, 255, 1)',
              firstMenuColor: 'rgba(255,255,255,0)',
              firstMenuColorSelect: 'rgba(255,255,255,0)',
              secondMenuColor: 'rgba(255,255,255,0)',
              secondMenuColorSelect: 'rgba(255,255,255,0)'
            }
          }
        }
        basicConfigList.unshift(param)
      }
    }
  })
  console.log(basicConfigList)
  return Promise.resolve(basicConfigList)
}
