<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-05-06 16:04:35
-->
<template>
  <div>
    <el-dialog :title="mode == 'show' ? '用户信息' : '编辑用户信息'" :visible.sync="dialogVisible" width="80%">
      <card-title title="基本信息" :collapse="false">
        <tr-block-view
          ref="baseInfo"
          class="view"
          :label-width="'100px'"
          :label-position="'right'"
          :span-size="3"
          :data="baseInfo"
          :items="formItems"
        >
          <template #levelSelect>
            <el-select v-model="baseInfo.positionalTitlesLevel" placeholder="请选择职位级别">
              <el-option v-for="item in levelOptions" :key="item.id" :label="item.name" :value="item.code"> </el-option>
            </el-select>
          </template>
        </tr-block-view>
      </card-title>
      <card-title title="基本信息" :collapse="false">
        <tr-block-view
          ref="otherInfo"
          class="view"
          :label-width="'100px'"
          :label-position="'right'"
          :span-size="3"
          :data="baseInfo2"
          :items="formItems2"
        >
        </tr-block-view>
      </card-title>
      <card-title title="角色信息" :collapse="false">
        <tr-block-view
          ref="roleInfo"
          class="view"
          :label-width="'100px'"
          :label-position="'right'"
          :span-size="3"
          :data="baseInfo3"
          :items="formItems3"
        >
        </tr-block-view>
      </card-title>
      <span v-if="mode == 'edit'" slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="selectlevel">提 交</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<config>
    {
    "title": "用户信息"
    }
    </config>
<script>
import CardTitle from '@/components/CardTitle.vue'
import { desDecrypt } from '@/utils/security'
export default {
  name: 'index',
  components: {
    CardTitle
  },
  data() {
    return {
      thirdSecretKey: this.$store.state.user.thirdSecretKey,
      dialogVisible: false,
      mode: '',
      user: null,
      sysid: null,
      baseInfo: {},
      baseInfo2: {},
      baseInfo3: {},
      levelOptions: [],
      profileConfig: [],
      formItems: [
        {
          label: '用户姓名',
          prop: 'name',
          value: data => (data.name ? data.name : '-')
          //   render: (h, params) => {
          //     return <div>{params.name}</div>
          //   }
        },
        {
          label: '性别',
          prop: 'gender',
          value: data => (data.gender == 1 ? '男' : '女')
          //   render: (h, params) => {
          //     return <div>{params.gender ? '男' : '女'}</div>
          //   }
        },
        {
          label: '登陆账号',
          prop: 'username',
          value: data => (data.username ? data.username : '-')
          //   render: (h, params) => {
          //     return <div>{params.username}</div>
          //   }
        },
        {
          label: '所属部门',
          prop: 'deptName',
          value: data => (data.deptName ? data.deptName : '-')
          //   render: (h, params) => {
          //     return <div>{params.billingTypeCode}</div>
          //   }
        },
        {
          label: '职位',
          prop: 'allDeptId',
          render: (h, params) => {
            return (
              <div>
                {params.allDeptId && Array.isArray(params.allDeptId) && params.allDeptId.length > 0
                  ? params.allDeptId.map(i => i.positionName).join('|')
                  : ''}
              </div>
            )
          }
        },
        {
          label: '职位级别',
          prop: 'positionalTitlesLevel',
          value: data =>
            data.positionalTitlesLevel
              ? this.levelOptions.find(i => i.code == data.positionalTitlesLevel)
                ? this.levelOptions.find(i => i.code == data.positionalTitlesLevel).name
                : '-'
              : '-',
          show: () => {
            return this.mode == 'show'
          }
        },
        {
          label: '职位级别',
          prop: 'positionalTitlesLevel',
          slotName: 'levelSelect',
          show: () => {
            return this.mode == 'edit'
          }
        },
        {
          label: '职称',
          prop: 'positionalTitles',
          value: data => (data.positionalTitles ? data.positionalTitles : '-')
          //   render: (h, params) => {
          //     return <div>{params.positionalTitles}</div>
          //   }
        },
        {
          label: '手机号码',
          prop: 'telephone',
          value: data => {
            if (data.telephone) {
              let flag = false
              if (this.profileConfig.length > 0) {
                if (this.profileConfig[0].profileConfig.telephone.publicFlag === true) {
                  flag = true
                }
              } else {
                flag = true
              }
              if (flag) {
                return desDecrypt(this.thirdSecretKey, data.telephone)
              } else {
                return '******'
              }
            } else {
              return '-'
            }
          }
          //   render: (h, params) => {
          //     return <div>{params.telephone}</div>
          //   }
        },
        {
          label: '电话（座机）',
          prop: 'phone',
          value: data => {
            if (data.phone) {
              let flag = false
              if (this.profileConfig.length > 0) {
                if (this.profileConfig[0].profileConfig.phone.publicFlag === true) {
                  flag = true
                }
              } else {
                flag = true
              }
              if (flag) {
                return desDecrypt(this.thirdSecretKey, data.phone)
              } else {
                return '******'
              }
            } else {
              return '-'
            }
          }
          // render: (h, params) => {
          //   return <div>{params.phone}</div>
          // }
        },

        {
          label: '状态',
          prop: 'enabled',
          value: data => (data.enabled ? '有效' : '无效')
          //   render: (h, params) => {
          //     return <div>{params.enabled ? '有效' : '无效'}</div>
          //   }
        }
      ],
      formItems2: [
        {
          label: '用户姓名',
          prop: 'name',
          value: data => (data.name ? data.name : '-')
          //   render: (h, params) => {
          //     return <div>{params.name}</div>
          //   }
        },
        {
          label: '性别',
          prop: 'gender',
          value: data => (data.gender == 1 ? '男' : '女')
          //   render: (h, params) => {
          //     return <div>{params.gender ? '男' : '女'}</div>
          //   }
        },
        {
          label: '登陆账号',
          prop: 'username',
          value: data => (data.username ? data.username : '-')
          //   render: (h, params) => {
          //     return <div>{params.username}</div>
          //   }
        }
      ],
      formItems3: [
        {
          label: '角色信息',
          span: 3,
          prop: 'name',
          value: data => (data.name ? data.name : '-')
          //   render: (h, params) => {
          //     return <div>{params.name}</div>
          //   }
        }
      ],
      listTypes: {
        applicableSupplierList: [
          { label: '全部适用', value: 1 },
          { label: '限定适用', value: 2 }
        ]
      }
    }
  },
  created() {
    this.$commonGet('auth', 'getSysId', { sysCode: 'oaGateway' }).then(res => {
      if (res.code === 200) {
        this.sysid = res?.result?.id ?? null
      }
    })
  },
  methods: {
    open(row, mode) {
      this.mode = mode
      console.log(row)
      this.user = row
      this.dialogVisible = true

      const params = {
        userIds: row.id
      }
      this.$commonGet('address', 'listByUserIds', params).then(resp => {
        if (resp.code === 200) {
          this.profileConfig = resp?.result || []
        }
      })
      this.$commonGet('auth', 'userOrgByUserId', { userId: row.id }).then(res => {
        console.log(res)
        if (res.code === 200) {
          this.baseInfo = res?.result ?? {}
          this.baseInfo.positionalTitlesLevel = res?.result?.rankConfig?.code ?? ''
          this.baseInfo2 = res?.result ?? {}
        } else {
          this.baseInfo = {}
          this.baseInfo.positionalTitlesLevel = ''
          this.baseInfo2 = {}
        }
      })
      this.$commonGet('auth', 'userrole', { id: row.id, rltype: 'menuRole', organType: 'administrative_organ', sysid: this.sysid }).then(
        res => {
          console.log(res)
          if (res.code === 200 && res.result && res.result.pre && Array.isArray(res.result.pre)) {
            this.baseInfo3 = { name: res.result.pre.map(i => i.description).join('|') }
          } else {
            this.baseInfo3 = {}
          }
        }
      )
      // if (mode == 'edit') {
      this.$commonGet('auth', 'rankList', { pageNum: 1, pageSize: 1000 }).then(res => {
        console.log(res)
        if (res.code === 200) {
          this.levelOptions = res?.result ?? []
        } else {
          this.levelOptions = []
        }
      })
      // }
      // else {
      //   this.$commonGet('auth', 'rankQueryById', { id: this.user.id }).then(res => {
      //     console.log(res)
      //     if (res.code === 200) {
      //       this.baseInfo.positionalTitlesLevel = res?.result ?? []
      //     } else {
      //       this.baseInfo.positionalTitlesLevel = []
      //     }
      //   })
      // }
    },
    selectlevel(val) {
      const data = {
        userId: this.user.id,
        rankCode: this.baseInfo.positionalTitlesLevel
      }
      console.log(data)
      if (data.rankCode) {
        this.$commonPost('auth', 'updateUserRank', data, { encrypt: true }).then(res => {
          if (res.code === 200) {
            this.$message.success('编辑职级信息成功')
            this.dialogVisible = false
          }
        })
      } else {
        this.$message.warning('职级信息不能为空')
      }
    }
  }
}
</script>

<style scoped lang="scss">
.el-dialog {
  height: 60%;
  .el-dialog__body {
    overflow-y: auto;
    height: 80%;
  }
}
.view .item {
  font-weight: 400 !important;
}
</style>
