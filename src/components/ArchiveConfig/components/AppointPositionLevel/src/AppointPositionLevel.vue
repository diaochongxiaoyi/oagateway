<!--
 * @Descripttion: 指定职位级别 
 * @Version: 1.0
 * @Author: tangguangyuan tangguangyuan@jcxx.com
 * @Date: 2024-05-16 09:17:28
-->
<template>
  <el-form label-width="110px" label-position="left" :model="model">
    <el-row>
      <el-col :span="24"
        ><el-form-item label="职位级别" required>
          <!-- candidaateGroups code -->
          <el-select v-model="model.candidateGroups" placeholder="请选择">
            <el-option v-for="item in rankList" :key="item.value" :label="item.name" :value="item.code"> </el-option>
          </el-select> </el-form-item
      ></el-col>
      <el-col :span="24">
        <el-form-item label="职级人员范围" required>
          <!-- user_rank -->
          <el-radio-group v-model="model.userRank">
            <el-radio label="same_dept">同部门</el-radio>
            <el-radio label="same_dept_and_higher">同部门及上级部门</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-col>
    </el-row>
  </el-form>
</template>

<script>
import API from './api'
import { trRequestCacheGet } from '@jxcc/tr-plugin-request'
export default {
  name: 'AppointPositionLevel',
  props: {
    value: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      model: {
        candidateGroups: '',
        userRank: ''
      },
      rankList: []
    }
  },
  watch: {
    value: {
      deep: true,
      handler(nVal) {
        this.model = nVal
      },
      immediate: true
    },
    model: {
      deep: true,
      handler(nVal) {
        this.$emit('input', nVal)
        this.$emit('data-change', nVal)
      },
      immediate: true
    }
  },
  created() {
    this.fetchRankList()
  },
  methods: {
    // 拉去职位列表
    async fetchRankList() {
      const resp = await trRequestCacheGet(API.getRankPageQuery, {
        pageNum: 1,
        pageSize: 1000,
        rankName: ''
      })
      if (resp && resp.result) {
        this.rankList = resp.result.records
      }
    }
  }
}
</script>

<style scoped lang="scss"></style>
