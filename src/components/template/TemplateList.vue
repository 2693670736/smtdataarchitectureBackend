<template>
  <div class="template-list">
    <!-- 搜索栏 -->
    <el-card class="search-card" shadow="never">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-input
            v-model="searchForm.keyword"
            placeholder="请输入关键词搜索模板"
            clearable
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <el-button type="primary" @click="handleSearch" :icon="Search">
            搜索
          </el-button>
          <el-button @click="handleReset" :icon="Refresh">重置</el-button>
        </el-col>
      </el-row>
    </el-card>

    <!-- 模板列表 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>需求模板列表</span>
          <el-button type="primary" @click="handleAdd" :icon="Plus">
            新增模板
          </el-button>
        </div>
      </template>

      <el-table
        v-loading="loading"
        :data="templateList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="templateId" label="模板ID" width="100" />
        <el-table-column prop="templateName" label="模板名称" min-width="150" />
        <el-table-column prop="context" label="模板描述" min-width="200" />
        <el-table-column prop="publisher" label="发布人" width="120" />
        <el-table-column prop="createAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button
                type="primary"
                size="small"
                @click="handleEdit(row)"
                :icon="Edit"
              >
                编辑
              </el-button>
              <el-button
                type="success"
                size="small"
                @click="handlePreview(row)"
                :icon="View"
              >
                预览
              </el-button>

              <el-button
                type="danger"
                size="small"
                @click="handleDelete(row)"
                :icon="Delete"
              >
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.page_size"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Edit, View, Delete, Refresh } from '@element-plus/icons-vue'
import { getTemplateList, deleteTemplate } from '../../api/template'

// 定义事件
const emit = defineEmits(['add', 'edit', 'preview'])

// 响应式数据
const loading = ref(false)
const templateList = ref([])

// 搜索表单
const searchForm = reactive({
  keyword: ''
})

// 分页信息
const pagination = reactive({
  page: 1,
  page_size: 10,
  total: 0
})

// 获取模板列表
const fetchTemplateList = async () => {
  loading.value = true
  try {
    // 模拟API调用延迟
    await new Promise((resolve) => setTimeout(resolve, 500))
    
    // 模拟数据 - 按照接口文档格式
    const mockResponse = {
      code: 0,
      msg: '操作成功',
      data: {
        page: 1,
        size: 10,
        total: 5,
        totalPage: 1,
        records: [
          {
            templateId: 1,
            templateName: '会员管理模板',
            context: '用于创建会员管理系统的需求模板，包含会员注册、登录、信息管理等功能',
            publisher: 'admin',
            templateSort: '业务流程',
            createAt: '2025-01-15 10:00:00',
            updateAt: '2025-01-15 10:00:00',
            jsonTextobject: {
              rawText: '请设计一张 {表名} 表，字段为 {字段集合}，并且添加备注 {备注}。',
              variables: [
                { "name": "表名", "desc": "数据库表的名称", "value": "null" },
                { "name": "字段集合", "desc": "字段及数据类型说明", "value": "null" },
                { "name": "备注", "desc": "额外的说明信息", "value": "null" }
              ]
            }
          },
          {
            templateId: 2,
            templateName: '订单管理模板',
            context: '用于创建订单管理系统的需求模板，包含订单创建、支付、跟踪等功能',
            publisher: 'admin',
            templateSort: '业务流程',
            createAt: '2025-01-16 14:30:00',
            updateAt: '2025-01-16 14:30:00',
            jsonTextobject: {
              rawText: '请设计一张 {表名} 表，字段为 {字段集合}，并且添加备注 {备注}。',
              variables: [
                { "name": "表名", "desc": "数据库表的名称", "value": "null" },
                { "name": "字段集合", "desc": "字段及数据类型说明", "value": "null" },
                { "name": "备注", "desc": "额外的说明信息", "value": "null" }
              ]
            }
          },
          {
            templateId: 3,
            templateName: '商品管理模板',
            context: '用于创建商品管理系统的需求模板，包含商品展示、搜索、购买等功能',
            publisher: 'admin',
            templateSort: '业务流程',
            createAt: '2025-01-17 09:15:00',
            updateAt: '2025-01-17 09:15:00',
            jsonTextobject: {
              rawText: '请设计一张 {表名} 表，字段为 {字段集合}，并且添加备注 {备注}。',
              variables: [
                { "name": "表名", "desc": "数据库表的名称", "value": "null" },
                { "name": "字段集合", "desc": "字段及数据类型说明", "value": "null" },
                { "name": "备注", "desc": "额外的说明信息", "value": "null" }
              ]
            }
          },
          {
            templateId: 4,
            templateName: '图书管理模板',
            context: '用于创建图书管理系统的需求模板，包含图书信息管理、借阅记录管理等功能',
            publisher: 'admin',
            templateSort: '业务流程',
            createAt: '2025-01-18 16:45:00',
            updateAt: '2025-01-18 16:45:00',
            jsonTextobject: {
              rawText: '请设计一张 {表名} 表，字段为 {字段集合}，并且添加备注 {备注}。',
              variables: [
                { "name": "表名", "desc": "数据库表的名称", "value": "null" },
                { "name": "字段集合", "desc": "字段及数据类型说明", "value": "null" },
                { "name": "备注", "desc": "额外的说明信息", "value": "null" }
              ]
            }
          },
          {
            templateId: 5,
            templateName: '用户管理模板',
            context: '用于创建用户管理系统的需求模板，包含用户注册、登录、权限管理等功能',
            publisher: 'admin',
            templateSort: '业务流程',
            createAt: '2025-01-19 11:20:00',
            updateAt: '2025-01-19 11:20:00',
            jsonTextobject: {
              rawText: '请设计一张 {表名} 表，字段为 {字段集合}，并且添加备注 {备注}。',
              variables: [
                { "name": "表名", "desc": "数据库表的名称", "value": "null" },
                { "name": "字段集合", "desc": "字段及数据类型说明", "value": "null" },
                { "name": "备注", "desc": "额外的说明信息", "value": "null" }
              ]
            }
          }
        ]
      }
    }

    // TODO: 前后端联测时，取消注释以下真实API调用
    // const params = {
    //   page: pagination.page,
    //   size: pagination.page_size,
    //   keyword: searchForm.keyword,
    //   template_sort: '',
    //   publisher: ''
    // }
    // const response = await getTemplateList(params)
    
    const response = mockResponse
    
    if (response.code === 0) {
      templateList.value = response.data.records || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.msg || '获取模板列表失败')
    }
  } catch (error) {
    console.error('获取模板列表失败:', error)
    ElMessage.error('获取模板列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchTemplateList()
}

// 重置搜索
const handleReset = () => {
  searchForm.keyword = ''
  pagination.page = 1
  fetchTemplateList()
}

// 新增模板
const handleAdd = () => {
  emit('add')
}

// 编辑模板
const handleEdit = (row) => {
  emit('edit', row)
}

// 预览模板
const handlePreview = (row) => {
  emit('preview', row)
}

// 删除模板
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除模板"${row.templateName}"吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    // 模拟API调用延迟
    await new Promise((resolve) => setTimeout(resolve, 300))
    
    // 模拟删除响应
    const mockResponse = { code: 0, msg: '操作成功' }
    
    // TODO: 前后端联测时，取消注释以下真实API调用
    // const response = await deleteTemplate(row.templateId)
    
    const response = mockResponse
    
    if (response.code === 0) {
      ElMessage.success('删除成功')
      // 从本地列表中移除
      const index = templateList.value.findIndex(item => item.templateId === row.templateId)
      if (index > -1) {
        templateList.value.splice(index, 1)
        pagination.total--
      }
    } else {
      ElMessage.error(response.msg || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除模板失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 分页大小改变
const handleSizeChange = (size) => {
  pagination.page_size = size
  pagination.page = 1
  fetchTemplateList()
}

// 当前页改变
const handleCurrentChange = (page) => {
  pagination.page = page
  fetchTemplateList()
}

// 组件挂载时获取数据
onMounted(() => {
  fetchTemplateList()
})
</script>

<style scoped>
.template-list {
  padding: 20px;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
