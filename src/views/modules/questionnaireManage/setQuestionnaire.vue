<!--
 * @Descripttion:
 * @Version: 1.0
 * @Author: changyuchuan changyuchuan@jxcc.com
 * @Date: 2024-07-10 15:42:38
-->
<template>
  <div ref="scrollContainer" class="table-page survey-container">
    <el-card v-if="type !== 'view'" class="left-card">
      <el-collapse ref="stickyHeader" v-model="activeNames" :class="{ stick: leftFixed }">
        <el-collapse-item title="个人信息" name="0">
          <!-- 添加选项 -->
          <el-form>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-user" @click="add('name')">姓名</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" @click="add('department')">
                  <span
                    ><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/department.svg" alt="" />部门</span
                  >
                </el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" @click="add('gender')">
                  <span><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/gender.svg" alt="" />性别</span>
                </el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" @click="add('local')">
                  <span
                    ><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/loaction.svg" alt="" />省市区</span
                  >
                </el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" @click="add('userCode')">
                  <span
                    ><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/number.svg" alt="" />员工编号</span
                  >
                </el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" @click="add('other')">
                  <span
                    ><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/message.svg" alt="" />其他信息</span
                  >
                </el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" @click="add('degree')">
                  <span><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/degree.svg" alt="" />学历</span>
                </el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" @click="add('age')">
                  <span
                    ><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/age_range.svg" alt="" />年龄段</span
                  ></el-button
                >
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" @click="add('position')">
                  <span><img style="width: 12px; height: 12px; margin-right: 5px" src="@/icons/survey_svg/rank.svg" alt="" />职位</span>
                </el-button>
              </el-col>
            </el-form-item>
          </el-form>
        </el-collapse-item>
        <el-collapse-item title="题型" name="1">
          <!-- 添加选项 -->
          <el-form v-if="form.type === '0'">
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-help" @click="add('radio')">单选</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-check" @click="add('checkbox')">多选</el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-minus" @click="add('input')">单项填空</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-s-operation" @click="add('mulitiInput')">多项填空</el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-menu" @click="add('matrixRadio')">矩阵单选</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-finished" @click="add('matrixCheckbox')">矩阵多选</el-button>
              </el-col>
            </el-form-item>
          </el-form>
          <el-form v-if="form.type === '1'">
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-help" @click="add('radio')">投票单选</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-check" @click="add('checkbox')">投票多选</el-button>
              </el-col>
            </el-form-item>
          </el-form>
          <el-form v-if="form.type === '2'">
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-help" @click="add('radio')">单选</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-check" @click="add('checkbox')">多选</el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-minus" @click="add('input')">单项填空</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-s-operation" @click="add('mulitiInput')">多项填空</el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-menu" @click="add('matrixRadio')">矩阵单选</el-button>
              </el-col>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-finished" @click="add('matrixCheckbox')">矩阵多选</el-button>
              </el-col>
            </el-form-item>
            <el-form-item>
              <el-col :span="12">
                <el-button type="text" icon="el-icon-star-off" @click="add('satisfactionScore')">满意度打分</el-button>
              </el-col>
            </el-form-item>
          </el-form>
        </el-collapse-item>
      </el-collapse>
    </el-card>
    <el-card :class="type !== 'view' ? 'right-card' : 'no-left-card'" shadow="never">
      <el-row v-if="type !== 'view'" style="float: right">
        <el-button type="primary" size="mini" @click="cancle()">取消</el-button>
        <el-button type="primary" size="mini" @click="onSubmit(false, false)">保存</el-button>
        <el-button type="primary" size="mini" @click="onSubmit(true, true)">发布</el-button>
      </el-row>
      <el-form ref="form" :model="form" size="small" label-position="top" style="margin-top: 30px">
        <!-- 右侧头部 -->
        <div>
          <el-form-item v-if="moreWidth" style="text-align: center; width: 100%">
            <input v-model="form.title" style="width: 100%" :readonly="type === 'view'" class="headInput my-input-sc-base" maxlength="64" />
          </el-form-item>
          <el-form-item v-if="!moreWidth" style="text-align: center">
            <input v-model="form.title" :readonly="type === 'view'" class="headInput my-input-sc-base" maxlength="64" />
          </el-form-item>
          <!-- 添加选项 -->
          <el-form-item v-if="type !== 'view'" style="text-align: center">
            <el-button type="primary" @click="selectHistorySurvey()">从历史问卷选择</el-button>
            <el-button type="primary" @click="setSurvey()">问卷设置</el-button>
          </el-form-item>
        </div>
        <!-- 遍历已创建的选项渲染 -->
        <div v-for="(item, index) in form.itemList" :key="index" class="item">
          <div shadow="hover">
            <el-form-item :rules="item.rules">
              <!-- 每一道题的序号加题目 -->
              <template v-if="item.type !== 'mulitiInput'" slot="label">
                <!-- 题目序号 -->
                <span>{{ item.sort + '.' }}</span>
                <my-title :data="item.title" tag="span" class="ql-editor" />
              </template>
              <template v-else slot="label">
                <span>{{ item.sort + '.' }}</span>
                <multi-input-title :data="item.title" tag="span" :children="item.children" :index="index" :type="type" class="ql-editor" />
              </template>
              <!-- 单项填空 -->
              <div v-if="item.type === 'input'">
                <el-cascader
                  v-if="item.secType === 'local'"
                  v-model="form.data[item.prop]"
                  :props="{ value: 'label', label: 'label', children: 'children' }"
                  :placeholder="'请选择省市区'"
                  :options="areaData.data"
                  :disabled="type === 'view'"
                  @change="handleCascaderChange"
                >
                </el-cascader>
                <el-input v-else v-model="form.data[item.prop]" :placeholder="'请输入'" :disabled="type === 'view'"></el-input>
              </div>
              <!-- 单选 -->
              <div v-else-if="item.type === 'radio'">
                <el-radio-group v-model="form.data[item.prop]" :disabled="type === 'view'">
                  <div v-for="(elm, i) in item.options" :key="i" class="warp">
                    <el-radio :label="elm.value" :disabled="item.disabled ? item.disabled : false">{{ i + 1 + '. ' + elm.label }}</el-radio>
                  </div>
                </el-radio-group>
              </div>
              <!-- 满意度打分 -->
              <div v-else-if="item.type === 'satisfactionScore'">
                <el-radio-group v-model="form.data[item.prop]" :disabled="type === 'view'">
                  <div v-for="(elm, i) in item.options" :key="i" class="warp">
                    <el-radio :label="elm.value" :disabled="item.disabled ? item.disabled : false">{{ i + 1 + '. ' + elm.label }}</el-radio>
                  </div>
                </el-radio-group>
              </div>
              <!-- 多选 -->
              <div v-else-if="item.type === 'checkbox'">
                <el-checkbox-group v-model="form.data[item.prop]" :disabled="type === 'view'">
                  <el-checkbox
                    v-for="(elm, i) in item.options"
                    :key="i"
                    class="warp"
                    :label="elm.id"
                    :disabled="item.disabled ? item.disabled : false"
                    >{{ i + 1 + '. ' + elm.label }}
                  </el-checkbox>
                </el-checkbox-group>
              </div>

              <!-- 多项填空 -->
              <div v-if="item.type === 'mulitiInput'">
                <!-- <div v-for="(node, index) in item.children" :key="index">
                  <el-form-item :label="node.title" :rules="node.rules">
                    <el-input
                      v-model="form.data[node.prop]"
                      class="disabled"
                      :placeholder="'请输入' + node.title"
                      :disabled="node.disabled ? node.disabled : false"
                    ></el-input>
                  </el-form-item>
                </div> -->
              </div>
              <!-- 矩阵多选 选项横置-->
              <div v-else-if="item.type === 'matrixCheckbox'">
                <el-table :data="item.rowOptions" style="width: 100%">
                  <el-table-column prop="label" fixed width="100"></el-table-column>
                  <el-table-column v-for="(opt, optIndex) in item.options" :key="optIndex" :label="opt.label">
                    <template slot-scope="scope">
                      <el-checkbox v-model="scope.row.value[optIndex]" :disabled="type === 'view'"></el-checkbox>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <!-- 矩阵单选-->
              <div v-else-if="item.type === 'matrixRadio'">
                <el-table :data="item.rowOptions" style="width: 100%">
                  <el-table-column prop="label" fixed width="100"></el-table-column>
                  <el-table-column v-for="(opt, optIndex) in item.options" :key="optIndex" :label="opt.label">
                    <template slot-scope="scope">
                      <el-radio
                        v-model="scope.row.value"
                        class="matrixRadio"
                        :label="opt.id[scope.$index] ? opt.id[scope.$index] : optIndex"
                        :disabled="type === 'view'"
                      >
                      </el-radio>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <!-- 上移、下移、删除 -->
              <div v-if="type !== 'view'" style="float: right; margin-top: 5px">
                <el-button @click="edit(item, index)">编辑</el-button>
                <el-button @click="copy(item, index)">复制</el-button>
                <el-button @click="handleItem('del', item)">删除</el-button>
                <el-button v-if="index != 0" @click="handleItem('up', item)">上移</el-button>
                <el-button v-if="index != form.itemList.length - 1" @click="handleItem('down', item)">下移</el-button>
                <el-button v-if="index != 0" @click="handleItem('first', item)">最前</el-button>
                <el-button v-if="index != form.itemList.length - 1" @click="handleItem('last', item)">最后</el-button>
              </div>
              <br />
              <div v-if="item.openEditor ? item.openEditor : false" style="margin-top: 10px">
                <!-- 富文本编辑器 -->
                <!-- <tr-editor ref="trEditorRef" :pass-by-content="item.title" @updateContent="TrEditor"></tr-editor>-->
                <!-- 富文本编辑器 -->
                <tinymce-editor
                  ref="trEditorRef"
                  v-model="item.title"
                  style="padding-top: 20px"
                  :height="height"
                  :debounce-get-html="true"
                  @updateContent="getHtml"
                >
                </tinymce-editor>
                <!-- 选项题目属性编辑 -->
                <el-row :gutter="24" style="margin-top: 10px">
                  <el-col :span="8">
                    <label
                      >题型：
                      <el-select v-model="item.type" size="small" @change="changeType(item)">
                        <el-option
                          v-for="optionType in typeMap"
                          :key="optionType.value"
                          :label="optionType.label"
                          :value="optionType.value"
                        />
                      </el-select>
                    </label>
                  </el-col>
                  <el-col :span="6">
                    <label>是否必答：<el-checkbox v-model="item.isRequire" @change="changeisRequire(item)" /></label>
                  </el-col>
                  <el-col v-if="item.type === 'mulitiInput'" :span="4">
                    <el-button type="primary" @click.stop="handleInsertBlank">插入填空符</el-button>
                  </el-col>
                </el-row>
                <el-table
                  v-if="item.type.includes('matrix')"
                  :header-cell-style="{ 'text-align': 'center' }"
                  :cell-style="{ 'text-align': 'center' }"
                  :data="item.rowOptions"
                  style="display: inline-block; width: 38%; float: left"
                >
                  <el-table-column>
                    <template slot="header">
                      <span style="padding-right: 55px">行标题</span>
                    </template>
                    <template slot-scope="scope">
                      <el-col :span="20"><el-input v-model="scope.row.label" size="medium"></el-input></el-col>
                      <el-col :span="4">
                        <span class="name-col-edit">
                          <i
                            class="el-icon-circle-plus-outline name-col-icon task-add"
                            @click="emitOptionAdd(scope.$index, item.rowOptions, item.type)"
                          />
                          <i
                            class="el-icon-remove-outline name-col-icon task-remove"
                            @click="emitOptionRemove(scope.$index, item.rowOptions)"
                          />
                        </span>
                      </el-col>
                    </template>
                  </el-table-column>
                </el-table>
                <el-table
                  v-if="item.type !== 'input' && item.type !== 'mulitiInput'"
                  :header-cell-style="{ 'text-align': 'center' }"
                  :cell-style="{ 'text-align': 'center' }"
                  :data="item.options"
                  style="display: inline-block"
                  :style="{ width: item.type == 'satisfactionScore' ? '100%' : '60%' }"
                >
                  <el-table-column>
                    <template slot="header">
                      <span style="padding-right: 55px">选项文字</span>
                    </template>
                    <template slot-scope="scope">
                      <el-col :span="20"><el-input v-model="scope.row.label" size="medium"></el-input></el-col>
                      <el-col :span="4">
                        <span class="name-col-edit">
                          <i
                            class="el-icon-circle-plus-outline name-col-icon task-add"
                            @click="emitOptionAdd(scope.$index, item.options)"
                          />
                          <i
                            class="el-icon-remove-outline name-col-icon task-remove"
                            @click="emitOptionRemove(scope.$index, item.options)"
                          />
                        </span>
                      </el-col>
                    </template>
                  </el-table-column>
                  <el-table-column width="150" label="上移下移">
                    <template slot-scope="scope">
                      <span>
                        <i v-show="scope.$index !== 0" class="el-icon-top name-col-icon" @click="optionUp(scope.$index, item)" />
                        <i
                          v-show="scope.$index !== item.options.length - 1"
                          class="el-icon-bottom name-col-icon"
                          @click="optionDown(scope.$index, item)"
                        />
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column v-if="item.type == 'satisfactionScore'" label="设置分数">
                    <template slot-scope="scope">
                      <el-col :span="24"><el-input v-model="scope.row.scoreValue" type="number" size="medium"></el-input></el-col>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
              <el-button
                v-if="item.openEditor ? item.openEditor : false"
                type="primary"
                style="width: 100%; margin-top: 20px"
                @click="closeEditor(item)"
                >完成编辑</el-button
              >
            </el-form-item>
          </div>
        </div>
      </el-form>
    </el-card>
    <el-dialog ref="settingDialog" :visible.sync="openSet" width="70%">
      <template slot="title">
        <span style="font-size: 22px; font-weight: 700">问卷设置</span>
      </template>
      <el-row>
        <div style="width: 22%; display: inline-block; float: left; min-height: 25rem; font-size: 20px; height: 643px">
          <el-card style="height: 100%">
            <br />
            <p><i class="el-icon-s-tools" /> 基本设置</p>
            <br />
            <p><i class="el-icon-edit" /> 作答次数设置</p>
            <br />
            <p><i class="el-icon-view" /> 匿名设置</p>
            <br />
            <p><i class="el-icon-s-custom" /> 问卷参与人设置</p>
            <br />
            <p v-if="form.type == 2"><i class="el-icon-s-home" /> 测评单位设置</p>
            <br v-if="form.type == 2" />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
            <br />
          </el-card>
        </div>
        <div style="width: 77%; display: inline-block; min-height: 25rem; margin-left: 0.5%">
          <el-form :model="form" label-position="top">
            <el-card>
              <template slot="header">
                <span style="font-size: 18px; font-weight: 500">基本设置</span>
              </template>
              <el-form-item>
                <template slot="label">
                  <span style="font-size: 16px; font-weight: 400">问卷标题</span>
                </template>
                <el-input v-model="form.title" autocomplete="off" maxlength="64"></el-input>
              </el-form-item>
              <el-form-item>
                <template slot="label">
                  <span style="font-size: 16px; font-weight: 400">时间设置</span>
                </template>
                <span>
                  开始时间：
                  <el-date-picker
                    v-model="form.startTime"
                    :picker-options="getStartPicker()"
                    type="datetime"
                    placeholder="选择日期时间"
                    default-time="12:00:00"
                    @change="checkEndTime()"
                  >
                  </el-date-picker>
                </span>
                <span>
                  结束时间：
                  <el-date-picker
                    v-model="form.endTime"
                    type="datetime"
                    placeholder="选择日期时间"
                    default-time="12:00:00"
                    :picker-options="getEndPicker()"
                    @change="checkEndTime()"
                  >
                  </el-date-picker>
                </span>
              </el-form-item>
            </el-card>
            <el-card style="margin-top: 5px">
              <template slot="header">
                <span style="font-size: 18px; font-weight: 500">作答次数限制</span>
              </template>
              <el-form-item>
                <el-radio-group v-model="form.numLimit">
                  <el-radio label="0" class="warp">每个用户只允许填写一次</el-radio>
                  <el-radio label="1" class="warp">每个用户每天填写一次</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-card>
            <el-card style="margin-top: 5px">
              <template slot="header">
                <span style="font-size: 18px; font-weight: 500">匿名设置</span>
              </template>
              <el-form-item>
                <span>
                  问卷提交后是否匿名:
                  <el-radio-group v-model="form.anonymousLimit">
                    <el-radio label="1" style="margin-left: 20px">是</el-radio>
                    <el-radio label="0" style="margin-left: 20px">否</el-radio>
                  </el-radio-group>
                </span>
              </el-form-item>
            </el-card>
            <el-card style="margin-top: 5px">
              <template slot="header">
                <span style="font-size: 18px; font-weight: 500">问卷参与人设置</span>
              </template>
              <el-form-item label="">
                <el-col :span="6">
                  <span>选择问卷参与人:</span>
                </el-col>
                <el-col :span="12">
                  <gateway-user-choice
                    v-model="form.userIdString"
                    multiple
                    :org-id="organIdList"
                    style="margin: 0"
                    :init-data="organList"
                    @selectData="setUser"
                  >
                  </gateway-user-choice>
                </el-col>
              </el-form-item>
              <el-form-item label="">
                <el-col :span="6">
                  <span>选择问卷参与群组:</span>
                </el-col>
                <el-col :span="12">
                  <gateway-organ-choice
                    v-model="form.receiveOrg"
                    multiple
                    :org-id="organIdList"
                    :init-data="organList"
                    @selectData="setDept"
                  ></gateway-organ-choice>
                </el-col>
              </el-form-item>
            </el-card>
            <el-card v-if="form.type == 2" style="margin-top: 5px">
              <template slot="header">
                <span style="font-size: 18px; font-weight: 500">测评单位设置(对接人将能看到测评情况，并进行整改反馈)</span>
              </template>
              <el-form-item label="">
                <el-col :span="6">
                  <span>选择测评单位对接人:</span>
                </el-col>
                <el-col :span="12">
                  <gateway-user-choice
                    v-model="form.depUserId"
                    :multiple="false"
                    :org-id="organIdList"
                    style="margin: 0"
                    :init-data="organList"
                    @selectData="setDepUser"
                  >
                  </gateway-user-choice>
                </el-col>
              </el-form-item>
            </el-card>
          </el-form>
        </div>
      </el-row>
      <el-row style="">
        <el-button style="margin-left: 45%; width: 10%; margin-top: 5px; margin-bottom: 5px" type="primary" @click="configSubmit()"
          >保 存</el-button
        >
      </el-row>
    </el-dialog>

    <select-history-survey
      v-if="type !== 'view' && showHistory"
      ref="selectHistorySurvey"
      :survey-type="form.type"
      :history-select-id="historySelectId"
      @confirmSelect="copyHistorySelect"
    />
  </div>
</template>
<config>
  {
  "title": "设计问卷"
  }
</config>
<script>
import MultiInputTitle from './common/MultiInputTitle.vue'
import 'quill/dist/quill.core.css'
import areaData from '@/assets/areaData.json'
// import TrEditor from '@/components/base/BaseTrEditor/TrEditor'
import TinymceEditor from '@/components/TinyEditor'
import MyTitle from './common/MyTitle.vue'
import filters from '@/utils/filters'
import surveyMixin from './common/survey-mixin'
import SelectHistorySurvey from './common/select-history-survey.vue'
import BaseMutUserChoiceEmail from '@/components/BaseMutUserChoiceEmail.vue'
export default {
  name: 'set-questionnaire',
  components: {
    // TrEditor,
    TinymceEditor,
    SelectHistorySurvey,
    MyTitle,
    MultiInputTitle,
    BaseMutUserChoiceEmail
  },
  mixins: [surveyMixin],
  props: {
    id: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'add'
    },
    height: {
      type: String,
      default: '300'
    },
    moreWidth: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      organIdList: [],
      showHistory: false,
      areaData: areaData,
      surveyId: '',
      showUserDialog: false,
      leftFixed: false,
      form: {
        itemList: [],
        date: '',
        data: {},
        title: '',
        startTime: '',
        endTime: '',
        anonymousLimit: '0',
        numLimit: '0',
        userIdString: '',
        userList: [],
        userNameList: '',
        userIdList: [],
        depUserId: '',
        depUserName: '',
        type: 0,
        receiveOrg: ''
      },
      orgId: '4115',
      openSet: false,
      activeNames: ['0', '1'],
      value: '',
      matrixRadiosNum: 1,
      num: 1,
      itemTitle: '',
      itemText: new Array(1),
      questItem: {
        options: []
      },
      showItem: false,
      typeMap: [
        { label: '单选', value: 'radio' },
        { label: '多选', value: 'checkbox' },
        { label: '单项填空', value: 'input' },
        { label: '多项填空', value: 'mulitiInput' },
        { label: '矩阵单选', value: 'matrixRadio' },
        { label: '矩阵多选', value: 'matrixCheckbox' },
        { label: '满意度打分', value: 'satisfactionScore' }
      ],
      editIndex: '',
      editType: 'radio',
      historySelectId: [],
      orgList: [],
      organList: []
    }
  },
  watch: {
    'form.type': {
      handler(newVal, oldVal) {
        console.log(newVal)
        if (newVal === '0' || newVal === 0) {
          this.typeMap = [
            { label: '单选', value: 'radio' },
            { label: '多选', value: 'checkbox' },
            { label: '单项填空', value: 'input' },
            { label: '多项填空', value: 'mulitiInput' },
            { label: '矩阵单选', value: 'matrixRadio' },
            { label: '矩阵多选', value: 'matrixCheckbox' }
          ]
        } else if (newVal === '1' || newVal === 1) {
          this.typeMap = [
            { label: '投票单选', value: 'radio' },
            { label: '投票多选', value: 'checkbox' }
          ]
        } else {
          this.typeMap = [
            { label: '单选', value: 'radio' },
            { label: '多选', value: 'checkbox' },
            { label: '单项填空', value: 'input' },
            { label: '多项填空', value: 'mulitiInput' },
            { label: '矩阵单选', value: 'matrixRadio' },
            { label: '矩阵多选', value: 'matrixCheckbox' },
            { label: '满意度打分', value: 'satisfactionScore' }
          ]
        }
      },
      immediate: true,
      deep: true
    }
  },
  created() {
    if (this.type !== 'add') {
      this.surveyId = this.id
      this.fetchById(this.surveyId)
    } else {
      this.form.title = this.$route.query.title
      this.form.type = this.$route.query.surveyType
    }
    this.getOrganList()
  },
  methods: {
    getOrganList() {
      if (this.$store.getters.userId) {
        const params = { userId: this.$store.getters.userId }
        this.$commonGet('auth', 'getUserChooserRangeOrgan', params).then(res => {
          console.log(res)
          if (res.code === 200) {
            // this.orgList = res?.result?.organList ?? []
            this.organIdList = res?.result?.organIdList ?? [this.$store.state.user.buss_organ_id]
            this.organList = res?.result?.organList ?? []
            //未使用部门范围选择，先行注释
            // this.organIdList = res?.result?.organIdList ?? []
          }
        })
      }
    },
    handleCascaderChange(value) {
      console.log(value)
    },
    // 完成编辑
    closeEditor(item) {
      // 校验选项是否相等
      if (this.checkOptions(item)) item.openEditor = false
    },
    checkOptions(item) {
      const temp = item.options
      let flag = true
      if (temp && temp.length > 0) {
        temp.map((opt, index) => {
          for (let i = index + 1; i < temp.length; i++)
            if (opt.label === temp[i].label) {
              this.$message({
                type: 'error',
                message: '第' + item.sort + '题存在重复选项：' + '选项' + String(index + 1) + '、' + '选项' + String(i + 1) + '重复'
              })
              flag = false
            }
        })
      }
      return flag
    },
    getStartPicker() {
      return {
        disabledDate: time => {
          const temp = new Date()
          if (this.form.endTime) {
            if (typeof this.form.endTime === 'string') this.form.endTime = new Date(this.form.endTime)
            const end = this.form.endTime.getTime()
            return time.getTime() < temp.getTime() - 24 * 60 * 60 * 1000 || time.getTime() > end
          } else {
            return time.getTime() < temp.getTime() - 24 * 60 * 60 * 1000
          }
        }
      }
    },
    getEndPicker() {
      return {
        disabledDate: time => {
          if (this.form.startTime) {
            if (typeof this.form.startTime === 'string') this.form.startTime = new Date(this.form.startTime)
            const temp = this.form.startTime.getTime() - 24 * 60 * 60 * 1000
            return time.getTime() < temp
          } else {
            return time.getTime() < new Date().getTime() - 24 * 60 * 60 * 1000
          }
        }
      }
    },
    checkEndTime() {
      if (this.form.startTime !== null && this.form.endTime !== null && this.form.startTime !== '' && this.form.endTime !== '')
        if (this.form.startTime >= this.form.endTime) {
          ;(this.form.endTime = ''),
            this.$message({
              type: 'error',
              message: '结束时间需大于开始时间'
            })
        }
    },
    // 删除id
    deletId(source) {
      delete source.id
    },
    copyHistorySelect(selectList) {
      // 删除Id
      this.showHistory = false
      selectList.map(item => {
        this.historySelectId.push(item.id)
      })
      selectList.map(item => {
        this.deletId(item)
        // 多选prop为一个数列，需特殊处理
        const propString = item.prop
        const prop = {}
        if (item.type === 'checkbox') prop[propString] = []
        else prop[propString] = ''
        this.form.data = Object.assign({}, this.form.data, prop)
        this.form.itemList.push(item)
      })
      // 整理排序
      this.checkSort(this.form.itemList)
    },
    // 从历史问卷选择
    selectHistorySurvey() {
      this.showHistory = true
      this.$nextTick(() => {
        this.$refs['selectHistorySurvey'].dialogVisible = true
      })
    },
    // 设置问卷
    clickSelect() {
      this.showUserDialog = true
    },
    setSurvey() {
      if (this.surveyId === '') {
        this.form.startTime = ''
        this.form.endTime = ''
        this.form.anonymousLimit = '0'
        this.form.numLimit = '0'
        this.form.userIdString = ''
        this.form.userNameList = ''
        this.form.userList = []
        this.form.userIdList = []
        this.form.depUserId = ''
        this.form.depUserName = ''
      } else {
        this.resetConfig(this.surveyId)
      }
      this.openSet = true
    },
    // 重置配置信息
    resetConfig(id) {
      this.$commonGet('survey', 'getInfo', { id }).then(resp => {
        this.form.title = resp.result.title
        this.form.startTime = resp.result.startTime
        this.form.endTime = resp.result.endTime
        this.form.anonymousLimit = resp.result.anonymousLimit === null ? '0' : String(resp.result.anonymousLimit)
        this.form.numLimit = resp.result.numLimit === null ? '0' : String(resp.result.numLimit)
        this.form.userList = resp.result.userList
        this.form.userIdList = resp.result.userList.map(item => item.userId)
        this.form.userIdString = resp.result.userList.map(item => item.userId).join(',')
        this.form.userNameList = resp.result.userList.map(item => item.userName).join(',')
        this.form.depUserId = resp.result.feedbackBy
        this.form.depUserName = resp.result.feedbackByName
        this.form.type = String(resp.result.type)
      })
    },
    // 获取编辑器内容
    getHtml(e) {
      // this.form.itemList[this.editIndex].title = e.html
      if (this.form.itemList[this.editIndex].type === 'mulitiInput') {
        // 处理子问题
        this.form.itemList[this.editIndex].children = []
        const quesTitles = e
          .replace(/<.?span(.*?)>/g, '')
          .replace(/<.?p(.*?)>/g, '')
          .split('_____')
        // 截取的最后一段无须处理
        for (let i = 0; i < quesTitles.length - 1; i++) {
          this.form.itemList[this.editIndex].children.push({
            content: quesTitles[i],
            type: 3,
            sort: i,
            isAnswer: 0,
            level: 1,
            children: [
              {
                content: '',
                type: 3,
                sort: 0,
                isAnswer: 1,
                level: 2,
                id: null
              }
            ]
          })
        }
      }
      console.log(this.form.itemList[this.editIndex])
    },
    // 更改是否必填
    changeisRequire(item) {
      if (item.isRequire) {
        item.rules[0].required = true
      } else {
        item.rules[0].required = false
      }
    },
    // 更改题型
    changeType(item) {
      switch (item.type) {
        case 'input':
          this.addInput(item.type, item.sort - 1)
          break
        case 'mulitiInput':
          this.addMulitiInput(item.type, item.sort - 1)
          break
        case 'checkbox':
          this.addCheckBox(item.type, item.sort - 1)
          break
        case 'radio':
          this.addRadio(item.type, item.sort - 1)
          break
        case 'matrixRadio':
          this.addMatrixRadio(item.type, item.sort - 1)
          break
        case 'matrixCheckbox':
          this.addmatrixCheckbox(item.type, item.sort - 1)
          break
        case 'satisfactionScore':
          this.addsatisfactionScore(item.type, item.sort - 1)
      }
    },
    // 创建选项
    add(type) {
      switch (type) {
        case 'radio':
          this.addRadio(type)
          break
        case 'checkbox':
          this.addCheckBox(type)
          break
        case 'input':
          this.addInput(type)
          break
        case 'mulitiInput':
          this.addMulitiInput(type)
          break
        case 'matrixRadio':
          this.addMatrixRadio(type)
          break
        case 'matrixCheckbox':
          this.addmatrixCheckbox(type)
          break
        case 'satisfactionScore':
          this.addsatisfactionScore(type)
          break
        case 'local':
          this.addLocal('input')
          break
        case 'other':
          this.addOther('input')
          break
        case 'department':
          this.addPersonInput('input', 'department')
          break
        case 'name':
          this.addPersonInput('input', 'name')
          break
        case 'gender':
          this.addPersonInput('radio', 'gender')
          break
        case 'userCode':
          this.addPersonInput('input', 'userCode')
          break
        case 'degree':
          this.addPersonInput('radio', 'degree')
          break
        case 'age':
          this.addPersonInput('radio', 'age')
          break
        case 'position':
          this.addPersonInput('input', 'position')
      }
    },
    // 添加其它
    // 添加地区
    addOther(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '<span>请补充其他个人信息:</span>',
        type: type,
        options: [
          {
            label: '',
            value: ''
          }
        ],
        rules: [{ required: true, message: '请输入' }]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 添加姓名
    addPersonInput(type, title, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '<span>请输入:</span>',
        type: type,
        options: [
          {
            label: '',
            value: ''
          }
        ],
        rules: [{ required: true, message: '请输入' }]
      }
      if (title === 'name') {
        temp.title = '<span>请输入姓名:</span>'
      } else if (title === 'department') {
        temp.title = '<span>请输入部门:</span>'
        temp.secType = 'department' //标记为部门
      } else if (title === 'gender') {
        temp.title = '<span>您的性别:</span>'
        temp.options = [
          { label: '男', value: '0' },
          { label: '女', value: '1' }
        ]
      } else if (title === 'userCode') {
        temp.title = '<span>请输入员工编号:</span>'
      } else if (title === 'degree') {
        temp.title = '<span>您的学历:</span>'
        temp.options = [
          { label: '初中及以下', value: '0' },
          { label: '高中/中专', value: '1' },
          { label: '大学专科', value: '2' },
          { label: '大学本科', value: '3' },
          { label: '研究生及以上', value: '4' }
        ]
      } else if (title === 'age') {
        temp.title = '<span>您的年龄段:</span>'
        temp.options = [
          { label: '18岁以下', value: '0' },
          { label: '18~25', value: '1' },
          { label: '26~30', value: '2' },
          { label: '31~40', value: '3' },
          { label: '41~50', value: '4' },
          { label: '51~60', value: '4' },
          { label: '60以上', value: '4' }
        ]
      } else if (title === 'position') {
        temp.title = '<span>请输入您的职位:</span>'
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 关闭其它题目编辑器，只能打开一个题目编辑器
    colseOtherEditor(aim) {
      this.editIndex = aim
      this.form.itemList.map((item, index) => {
        if (aim !== index) {
          item.openEditor = false
        }
      })
    },
    // 添加地区
    addLocal(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '<span>请选择省份城市与地区:</span>',
        type: type,
        secType: 'local', //标记为省市区
        options: [
          {
            label: '',
            value: ''
          }
        ],
        rules: [{ required: true, message: '请输入' }]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 添加单选或更改
    addRadio(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      this.form.itemList.splice(insertlength, dlength, {
        prop: 'result' + length,
        sort: length,
        isRequire: true,
        options: [
          { label: '选项1', value: '0' },
          { label: '选项2', value: '1' }
        ],
        title: '<span>标题</span>',
        openEditor: true,
        type: type,
        rules: [{ required: true, message: '请输入' }]
      })
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 添加多选
    addCheckBox(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        options: [
          { label: '选项1', value: '0' },
          { label: '选项2', value: '1' }
        ],
        title: '标题',
        type: type,
        rules: [{ required: true, message: '请选择' }]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = []
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 添加单项填空
    addInput(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '<span>标题</span>',
        type: type,
        options: [
          {
            label: '',
            value: ''
          }
        ],
        rules: [{ required: true, message: '请输入' }]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    addMulitiInput(type, index) {
      console.log('type = ', type, 'index = ', index)
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '<span>问题一_____，问题二_____。</span>',
        type: type,
        children: [
          {
            content: '问题一',
            type: 3,
            sort: 0,
            isAnswer: 0,
            level: 1,
            children: [
              {
                content: '',
                type: 3,
                sort: 0,
                isAnswer: 1,
                level: 2,
                id: null
              }
            ]
          },
          {
            content: ',问题二',
            type: 3,
            sort: 1,
            isAnswer: 0,
            level: 1,
            children: [
              {
                content: '',
                type: 3,
                sort: 0,
                isAnswer: 1,
                level: 2,
                id: null
              }
            ]
          }
        ],
        rules: [{ required: true, message: '请输入' }]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 插入填空符
    handleInsertBlank() {
      const trEditorRef = this.$refs.trEditorRef[0]
      // const range = trEditorRef.getSelection()
      // const content = trEditorRef
      //   .getContent()
      //   .replace(/<.?span(.*?)>/g, '')
      //   .replace(/<.?p(.*?)>/g, '')
      // const currentEditItem = this.form.itemList[this.editIndex]

      trEditorRef.insertContent('_____，')
      // this.$nextTick(() => {
      //   trEditorRef.$refs['QuillEditor1'].quill.setSelection(range.endOffset + 6)
      // })
    },
    // 添加矩阵单选
    addMatrixRadio(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '矩阵单选',
        type: type,
        rules: [{ required: true, message: '选择' }],
        options: [
          {
            // prop: 'result' + length + '.children.' + 'result1',
            label: '很不满意',
            value: '0',
            id: []
          },
          {
            // prop: 'result' + length + '.children.' + 'result1',
            label: '不满意',
            value: '1',
            id: []
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '一般',
            value: '2',
            id: []
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '满意',
            value: '3',
            id: []
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '很满意',
            value: '4',
            id: []
          }
        ],
        rowOptions: [
          { label: '子标题1', value: '0' },
          { label: '子标题2', value: '0' }
        ]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 添加矩阵多选
    addmatrixCheckbox(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '矩阵多选题',
        type: type,
        rules: [{ required: true, message: '选择' }],
        options: [
          {
            // prop: 'result' + length + '.children.' + 'result1',
            label: '选项一',
            value: '0',
            id: []
          },
          {
            // prop: 'result' + length + '.children.' + 'result1',
            label: '选项二',
            value: '1',
            id: []
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '选项三',
            value: '2',
            id: []
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '选项四',
            value: '3',
            id: []
          }
        ],
        rowOptions: [
          { label: '子标题一', value: [false, false, false, false, false] },
          { label: '子标题二', value: [false, false, false, false, false] },
          { label: '子标题三', value: [false, false, false, false, false] }
        ]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    // 添加满意度调查
    addsatisfactionScore(type, index) {
      let length
      let dlength
      let insertlength
      // 区分增加与更改题型
      if (index === undefined) {
        insertlength = this.form.itemList.length
        length = this.form.itemList.length + 1
        dlength = 0
      } else {
        insertlength = index
        length = index + 1
        dlength = 1
      }
      const temp = {
        prop: 'result' + length,
        sort: length,
        openEditor: true,
        isRequire: true,
        title: '满意度调查',
        type: type,
        rules: [{ required: true, message: '选择' }],
        options: [
          {
            // prop: 'result' + length + '.children.' + 'result1',
            label: '不满意',
            value: '0',
            scoreValue: 1
          },
          {
            // prop: 'result' + length + '.children.' + 'result1',
            label: '不太满意',
            value: '1',
            scoreValue: 2
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '一般',
            value: '2',
            scoreValue: 3
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '基本满意',
            value: '3',
            scoreValue: 4
          },
          {
            // prop: 'result' + length + '.children.' + 'result2',
            label: '满意',
            value: '4',
            scoreValue: 5
          }
        ],
        rowOptions: [
          { label: '子标题1', value: 0 },
          { label: '子标题2', value: 1 },
          { label: '子标题3', value: 2 },
          { label: '子标题4', value: 3 },
          { label: '子标题5', value: 4 }
        ]
      }
      this.form.itemList.splice(insertlength, dlength, temp)
      this.colseOtherEditor(insertlength)
      const propString = 'result' + length
      const prop = {}
      prop[propString] = ''
      this.form.data = Object.assign({}, this.form.data, prop)
    },
    getTitle(item) {
      return item.title
    },
    // 增加/减少 子选项
    handleChange(val) {
      this.itemText.length = val
    },
    // 编辑
    edit(item, editIndex) {
      item.openEditor = true
      this.editType = item.type
      this.colseOtherEditor(editIndex)
    },
    // 关闭弹窗，清空数据
    clearItem() {
      this.num = 1
      this.itemTitle = ''
      this.itemText = ['']
      this.questItem = { options: [] }
      this.showItem = false
    },
    // 添加选项
    emitOptionAdd(index, options, type) {
      console.log(type)
      const addIndex = index + 2
      if (type === 'matrixRadio') {
        options.splice(index + 1, 0, {
          label: '子标题' + addIndex,
          value: '0'
        })
      } else if (type === 'matrixCheckbox') {
        options.splice(index + 1, 0, {
          label: '子标题' + addIndex,
          value: []
        })
      } else {
        options.splice(index + 1, 0, {
          label: '选项' + addIndex,
          value: addIndex - 1 + ''
        })
      }
    },
    // 删除选项
    emitOptionRemove(index, options) {
      const addIndex = index + 2
      if (options.length > 1) {
        options.splice(index, 1)
        // 删除子题目对应的option
        if (this.formInline(this.editIndex).type.includes('radio') || this.formInline(this.editIndex).type.includes('muliti')) {
          this.formInline[this.editIndex].option.splice(index, 1)
        }
      } else {
        this.$message({
          type: 'info',
          message: '至少保留一个选项'
        })
      }
    },
    // 整理顺序
    checkSort(data) {
      data.map((item, index) => {
        item.sort = index + 1
      })
    },
    // 选项上移
    optionUp(index, item) {
      const tempOption = item.options[index]
      item.options.splice(index, 1)
      item.options.splice(index - 1, 0, tempOption)
      this.checkSort(item.options)
    },
    // 选项下移
    optionDown(index, item) {
      this.optionUp(index + 1, item)
      this.checkSort(item.options)
    },
    // 判断上移、下移、删除
    handleItem(val, item) {
      switch (val) {
        case 'up':
          this.moveUp(item)
          break
        case 'down':
          this.moveDown(item)
          break
        case 'del':
          this.delItem(item)
          break
        case 'first':
          this.moveFirst(item)
          break
        case 'last':
          this.moveLast(item)
          break
        default:
          throw new Error('该操作不存在！')
      }
    },
    // 复制
    copy(item, index) {
      const temp = { ...item }
      // 复制后需要将对象中的数列和子对象进行剥离，同时删除Id
      if (temp.options) {
        temp.options = []
        item.options.map(opt => {
          const newOpt = { ...opt }
          newOpt.id = ''
          temp.options.push(newOpt)
        })
      }
      if (temp.rowOptions) {
        temp.rowOptions = []
        item.rowOptions.map(opt => {
          const newOpt = { ...opt }
          newOpt.id = ''
          temp.rowOptions.push(newOpt)
        })
      }
      temp.id = null // 清除Id
      temp.title = item.title + '副本'
      this.form.itemList.splice(index + 1, 0, temp)
      this.colseOtherEditor(index + 1)
      this.checkSort(this.form.itemList)
    },
    // 最前
    moveFirst(item) {
      const index = this.form.itemList.indexOf(item)
      this.form.itemList.unshift(...this.form.itemList.splice(index, 1))
      this.checkSort(this.form.itemList)
    },
    // 最后
    moveLast(item) {
      const index = this.form.itemList.indexOf(item)
      this.form.itemList.push(...this.form.itemList.splice(index, 1))
      this.checkSort(this.form.itemList)
    },
    // 上移
    moveUp(item) {
      const index = this.form.itemList.indexOf(item)
      this.form.itemList.splice(index, 1)
      this.form.itemList.splice(index - 1, 0, item)
      this.checkSort(this.form.itemList)
    },
    // 下移
    moveDown(item) {
      const index = this.form.itemList.indexOf(item)
      this.moveUp(this.form.itemList[index + 1])
      this.checkSort(this.form.itemList)
    },
    // 删除
    delItem(item) {
      const index = this.form.itemList.indexOf(item)
      this.form.itemList.splice(index, 1)
      this.checkSort(this.form.itemList)
    },
    cancle() {
      this.$router.push({
        path: '/questionnaireManage/questionnaireManageMain'
      })
      this.$store.dispatch('tabs/delTab', this.$route)
    },
    // 保存或发布
    async submit(isCommit, back) {
      let params
      let resp
      if (!isCommit) {
        params = {
          treeNodeList: this.transToTree(this.form.itemList),
          isCommit: isCommit,
          title: this.form.title,
          id: this.surveyId ? this.surveyId : null,
          type: Number(this.form.type),
          //修改为与提交相同
          startTime: filters.formatDate(this.form.startTime, 'YYYY-MM-DD HH:mm:ss'),
          endTime: filters.formatDate(this.form.endTime, 'YYYY-MM-DD HH:mm:ss'),
          anonymousLimit: this.form.anonymousLimit,
          numLimit: Number(this.form.numLimit),
          userList: this.form.userList.length > 0 ? this.form.userList : null,
          receiveOrg: this.form.receiveOrg
        }
        //修改为与提交相同
        if (this.form.type == '2') {
          params.feedbackBy = this.form.depUserId
          params.feedbackByName = this.form.depUserName
        }
        console.log('submit params', params)
        resp = await this.$commonPost('survey', 'saveSurvey', params, { isToken: true }).catch(console.log)
      } else {
        if ((this.form.userList.length > 0 || this.form.receiveOrg) && (this.form.type !== '2' || this.form.depUserId)) {
          params = {
            type: Number(this.form.type),
            title: this.form.title,
            treeNodeList: this.transToTree(this.form.itemList),
            isCommit: isCommit,
            id: this.surveyId ? this.surveyId : null,
            startTime: filters.formatDate(this.form.startTime, 'YYYY-MM-DD HH:mm:ss'),
            endTime: filters.formatDate(this.form.endTime, 'YYYY-MM-DD HH:mm:ss'),
            anonymousLimit: this.form.anonymousLimit,
            numLimit: Number(this.form.numLimit),
            userList: this.form.userList.length > 0 ? this.form.userList : null,
            receiveOrg: this.form.receiveOrg
          }
          if (this.form.type == '2') {
            params.feedbackBy = this.form.depUserId
            params.feedbackByName = this.form.depUserName
          }
          resp = await this.$commonPost('survey', 'submit', params, { isToken: true }).catch(console.log)
        } else {
          this.$message({
            type: 'warning',
            message: !this.form.userList.length ? '请至少选择一名问卷参与人' : '请选择一名测评单位对接人'
          })
        }
      }
      if (resp.success) {
        this.$message({
          type: 'success',
          message: resp.message ? resp.message : isCommit ? '发布成功' : '保存成功'
        })
        this.openSet = false
        this.surveyId = Number(resp.result)
        // 若需要返回列表页则返回
        if (back) {
          this.cancle()
        }
      }
    },
    // 因后端拆成了两个接口，弹窗的保存按钮仅保存配置
    async configSubmit() {
      const params = {
        type: Number(this.form.type),
        title: this.form.title,
        isCommit: false,
        id: this.surveyId ? Number(this.surveyId) : null,
        startTime: filters.formatDate(this.form.startTime, 'YYYY-MM-DD HH:mm:ss'),
        endTime: filters.formatDate(this.form.endTime, 'YYYY-MM-DD HH:mm:ss'),
        anonymousLimit: Number(this.form.anonymousLimit),
        numLimit: Number(this.form.numLimit),
        userList: this.form.userList.length > 0 ? this.form.userList : null,
        feedbackBy: this.form.depUserId ? this.form.depUserId : null,
        feedbackByName: this.form.depUserName ? this.form.depUserName : null,
        receiveOrg: this.form.receiveOrg
      }
      console.log('配置', params)

      const resp = await this.$commonPost('survey', 'config', params, { isToken: true }).catch(console.log)
      if (resp.success) {
        this.$message({
          type: 'success',
          message: resp.message ? resp.message : '保存配置成功'
        })
        this.openSet = false
        this.surveyId = Number(resp.result)
        console.log(this.surveyId)
      }
    },
    async onSubmit(isCommit, back) {
      // 需要返回则说明为外部保存按钮,需至少有一道题
      if (back) {
        if (this.form.itemList.length > 0) {
          // 校验是否存在重复选项
          let flag = true
          for (let i = 0; i < this.form.itemList.length; i++) {
            flag = this.checkOptions(this.form.itemList[i])
            if (!flag) break
          }
          if (flag) {
            this.submit(isCommit, back)
          }
        } else {
          this.$message({
            type: 'error',
            message: '请至少添加一道题目'
          })
        }
      } else {
        this.submit(isCommit, back)
      }
    },
    setUser(data) {
      const userName = data.map(item => item.name)
      this.form.userNameList = userName.join(',')
      this.form.userList = this.transToUserObject(data)
      this.form.userIdList = data.map(item => item.id)
    },
    setDept(data) {
      const organList = data.map(item => item.id)
      this.form.receiveOrg = organList.join(',')
    },
    setDepUser(data) {
      this.form.depUserName = data?.name ?? ''
    },
    // 转为用户对象
    transToUserObject(data) {
      const temp = []
      data.map(item => {
        temp.push({
          userId: Number(item.id),
          userName: item.name
        })
      })
      return temp
    }
  }
}
</script>

<style lang="scss" scoped>
.table-page {
  padding: 0;
}
.stick {
  position: fixed;
  top: 0;
  z-index: 0;
  width: 100%;
}
.matrixRadio {
  ::v-deep.el-radio__label {
    display: none !important;
  }
}
.ql-size-small {
  font-size: 0.75em;
}
::v-deep .ql-size-huge {
  font-size: 2.5em;
}
::v-deep .el-checkbox__label {
  display: inline-block;
  padding-left: 10px;
  line-height: 19px;
  font-size: 14px;
  /* display: inline-grid; */
  white-space: pre-line;
  word-wrap: break-word;
  overflow: hidden;
  /* line-height: 20px; */
}
::v-deep .el-radio__label {
  padding-left: 10px;
  display: inline-grid;
  white-space: pre-line;
  word-wrap: break-word;
  overflow: hidden;
  line-height: 20px;
}
::v-deep .el-input__inner {
  text-align: center;
}
::v-deep .ql-size-small {
  font-size: 0.75em;
}
::v-deep .el-dialog__body {
  padding: 0px 0px !important;
}
::v-deep .el-card__body {
  padding-top: 5px !important;
}
::v-deep .el-form-item__label {
  font-size: 20px !important;
}
::v-deep .el-card__body {
  padding-bottom: 0px !important;
}
.survey-container {
  display: flex;
  position: relative;
  justify-content: space-between;
  width: 100%;
  background-color: #f5f2f2;
  height: 100%;
  .right-card {
    width: 79.5%;
    margin-left: 20.5%;
    height: 100%;
    min-height: 500px;
    overflow: auto;
  }
  .left-card {
    width: 20%;
    position: absolute;
    min-height: calc(100vh - 120px);
    height: 100%;
  }
  .no-left-card {
    width: 100%;
    height: 100%;
  }
}

.warp {
  display: flex;
  align-items: center;
  margin-top: 10px;
}
.disabled {
  background: #f5f7fa;
}
.headInput {
  text-align: center;
  font-size: 20px;
  font-weight: 900;
}
input {
  -webkit-appearance: none;
  background-color: #fff;
  background-image: none;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  box-sizing: border-box;
  color: #606266;
  font-size: inherit;
  height: 40px;
  line-height: 40px;
  outline: 0;
  padding: 0 15px;
  transition: border-color 0.2s cubic-bezier(0.645, 0.045, 0.355, 1);
  margin: 10px 0 0;
}
.el-radio {
  color: #606266;
  cursor: pointer;
  margin-right: 0;
}
.name-col-edit {
  display: inline-block;
  position: absolute;
  right: 0;
}
.name-col-icon {
  padding: 8px;
  cursor: pointer;
  font-size: 20px;
}
.task-remove {
  color: #f56c6c;
}
.task-add {
  color: #409eff;
}
.item {
  border-bottom: 1px solid #ebeef5;
}
</style>
