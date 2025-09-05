<template>
  <el-dialog
    :model-value="visible"
    :title="dialogTitle"
    width="85%"
    :close-on-click-modal="false"
    :close-on-press-escape="true"
    @update:model-value="$emit('update:visible', $event)"
    @close="handleClose"
  >
    <div class="er-model-editor">
             <el-form
         ref="formRef"
         :model="form"
         :rules="rules"
         label-width="100px"
       >
        <el-form-item label="模型标题" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入ER模型标题"
          />
        </el-form-item>
        
        <el-form-item label="模型描述" prop="description">
          <el-input
            v-model="form.description"
            placeholder="请输入ER模型描述"
            type="textarea"
            :rows="3"
          />
        </el-form-item>
        
        <!-- 数据库设计表格编辑 -->
        <el-form-item label="数据库设计" prop="json_data" class="no-padding">
          <div class="tables-editor">
            <div class="editor-header">
              <span class="label">数据库设计表格</span>
              <div class="editor-tools">
                <el-button size="small" @click="handleFormatJson">格式化JSON</el-button>
                <el-button size="small" @click="handleSyncToJson">同步到JSON</el-button>
              </div>
            </div>
            
            <!-- 表格编辑区域 -->
            <div class="tables-content" v-if="parsedData">
              <!-- 实体表格 -->
              <div v-if="editableEntities.length > 0" class="entities-section">
                <h6>实体表设计</h6>
                <div v-for="(entity, entityIndex) in editableEntities" :key="entityIndex" class="entity-table">
                  <div class="table-header">
                    <el-input
                      v-model="entity.name"
                      placeholder="实体名称"
                      class="entity-name-input"
                      @input="handleEntityChange"
                    />
                    <el-button
                      type="danger"
                      size="small"
                      @click="removeEntity(entityIndex)"
                      :icon="Delete"
                    >
                      删除实体
                    </el-button>
                  </div>
                  
                  <!-- 属性表格 - 使用el-table -->
                  <el-table :data="entity.attributes" border stripe class="attribute-table">
                    <el-table-column label="字段英文名" min-width="200" align="left">
                      <template #default="{ row }">
                        <el-input
                          v-model="row['字段英文名']"
                          placeholder="字段英文名"
                          size="small"
                          @input="handleAttributeChange"
                        />
                      </template>
                    </el-table-column>
                    <el-table-column label="字段中文名" min-width="200" align="left">
                      <template #default="{ row }">
                        <el-input
                          v-model="row['字段中文名']"
                          placeholder="字段中文名"
                          size="small"
                          @input="handleAttributeChange"
                        />
                      </template>
                    </el-table-column>
                    <el-table-column label="操作" width="100" align="center">
                      <template #default="{ $index }">
                        <el-button
                          type="danger"
                          size="small"
                          @click="removeAttribute(entityIndex, $index)"
                          :icon="Delete"
                        />
                      </template>
                    </el-table-column>
                  </el-table>
                  
                  <!-- 添加属性按钮 -->
                  <div class="add-attribute">
                    <el-button
                      type="primary"
                      size="small"
                      @click="addAttribute(entityIndex)"
                      :icon="Plus"
                    >
                      添加字段
                    </el-button>
                  </div>
                </div>
                
                <!-- 添加实体按钮 -->
                <div class="add-entity">
                  <el-button
                    type="primary"
                    @click="addEntity"
                    :icon="Plus"
                  >
                    添加实体
                  </el-button>
                </div>
              </div>
              
              <!-- 关系表格 -->
              <div v-if="editableRelationships.length > 0" class="relationships-section">
                <h6>关系表设计</h6>
                <el-table :data="editableRelationships" border stripe class="relationship-table">
                  <el-table-column label="关系名称" min-width="180" align="left">
                    <template #default="{ row }">
                      <el-input
                        v-model="row.name"
                        placeholder="关系名称"
                        size="small"
                        @input="handleRelationshipChange"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column label="源实体" min-width="150" align="left">
                    <template #default="{ row }">
                      <el-select
                        v-model="row.from"
                        placeholder="源实体"
                        size="small"
                        @change="handleRelationshipChange"
                      >
                        <el-option
                          v-for="entity in editableEntities"
                          :key="entity.name"
                          :label="entity.name"
                          :value="entity.name"
                        />
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column label="目标实体" min-width="150" align="left">
                    <template #default="{ row }">
                      <el-select
                        v-model="row.to"
                        placeholder="目标实体"
                        size="small"
                        @change="handleRelationshipChange"
                      >
                        <el-option
                          v-for="entity in editableEntities"
                          :key="entity.name"
                          :label="entity.name"
                          :value="entity.name"
                        />
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column label="关系类型" min-width="150" align="center">
                    <template #default="{ row }">
                      <el-select
                        v-model="row.type"
                        placeholder="关系类型"
                        size="small"
                        @change="handleRelationshipChange"
                      >
                        <el-option label="一对一" value="1:1" />
                        <el-option label="一对多" value="1:N" />
                        <el-option label="多对一" value="N:1" />
                        <el-option label="多对多" value="M:N" />
                      </el-select>
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="100" align="center">
                    <template #default="{ $index }">
                      <el-button
                        type="danger"
                        size="small"
                        @click="removeRelationship($index)"
                        :icon="Delete"
                      />
                    </template>
                  </el-table-column>
                </el-table>
                
                <!-- 添加关系按钮 -->
                <div class="add-relationship">
                  <el-button
                    type="primary"
                    size="small"
                    @click="addRelationship"
                    :icon="Plus"
                  >
                    添加关系
                  </el-button>
                </div>
              </div>
            </div>
            
            <!-- JSON编辑区域 -->
            <div class="json-editor">
              <div class="editor-header">
                <span class="label">JSON数据</span>
                <div class="editor-tools">
                  <el-button size="small" @click="handleSyncToTables">同步到表格</el-button>
                  <el-button size="small" @click="handleValidateJson">验证JSON</el-button>
                </div>
              </div>
              <el-input
                v-model="form.json_data"
                type="textarea"
                :rows="20"
                placeholder="请输入JSON格式的数据库设计数据..."
                @input="handleJsonChange"
              />
            </div>
          </div>
        </el-form-item>
      </el-form>
    </div>
    
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Delete, Plus } from '@element-plus/icons-vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  erModelData: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:visible', 'success'])

// 表单引用
const formRef = ref()

// 提交加载状态
const submitLoading = ref(false)

// 表单数据
const form = reactive({
  title: '',
  description: '',
  json_data: ''
})

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入模型标题', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入模型描述', trigger: 'blur' }
  ],
  json_data: [
    { required: true, message: '请输入JSON数据', trigger: 'blur' }
  ]
}

// 可编辑的实体数据
const editableEntities = ref([])

// 可编辑的关系数据
const editableRelationships = ref([])

// 解析后的数据
const parsedData = ref(null)

// 计算属性
const dialogTitle = computed(() => {
  return props.erModelData ? '编辑ER模型' : '新建ER模型'
})

// 监听器
watch(() => props.visible, (newVal) => {
  if (newVal && props.erModelData) {
    initFormData()
  }
})

// 初始化表单数据
const initFormData = () => {
  if (props.erModelData) {
    form.title = props.erModelData.erName || ''
    form.description = props.erModelData.description || ''
    form.json_data = typeof props.erModelData.erJson === 'string' 
      ? props.erModelData.erJson 
      : JSON.stringify(props.erModelData.erJson || {})
    
    // 解析JSON数据
    try {
      const parsed = typeof props.erModelData.erJson === 'string' 
        ? JSON.parse(props.erModelData.erJson)
        : props.erModelData.erJson
      parsedData.value = parsed
      initEditableData(parsed)
    } catch (error) {
      console.error('JSON解析失败:', error)
      parsedData.value = null
    }
  } else {
    form.title = ''
    form.description = ''
    form.json_data = ''
    parsedData.value = null
    editableEntities.value = []
    editableRelationships.value = []
  }
}

// 初始化可编辑数据
const initEditableData = (data) => {
  // 初始化实体数据
  if (data.entities && Array.isArray(data.entities)) {
    editableEntities.value = data.entities.map(entity => {
      return {
        name: entity.name || '',
        attributes: entity.attribute ? entity.attribute.map(attr => {
          return {
            '字段英文名': attr['字段英文名'] || attr.name || '',
            '字段中文名': attr['字段中文名'] || attr.description || ''
          }
        }) : []
      }
    })
  } else {
    editableEntities.value = []
  }
  
  // 初始化关系数据
  if (data.relationship && Array.isArray(data.relationship)) {
    editableRelationships.value = data.relationship.map(rel => ({
      name: rel.name || '',
      from: rel.from || '',
      to: rel.to || '',
      type: rel.type || '1:N'
    }))
  } else {
    editableRelationships.value = []
  }
}

// 处理JSON变化
const handleJsonChange = () => {
  try {
    const parsed = JSON.parse(form.json_data)
    parsedData.value = parsed
    initEditableData(parsed)
  } catch (error) {
    // JSON格式错误时不处理
  }
}

// 格式化JSON
const handleFormatJson = () => {
  try {
    const parsed = JSON.parse(form.json_data)
    form.json_data = JSON.stringify(parsed, null, 2)
    ElMessage.success('JSON格式化成功')
  } catch (error) {
    ElMessage.error('JSON格式错误，无法格式化')
  }
}

// 同步JSON到表格
const handleSyncToJson = () => {
  try {
    const updatedData = {
      entities: editableEntities.value.map(entity => ({
        name: entity.name,
        attribute: entity.attributes.map(attr => ({
          '字段英文名': attr['字段英文名'],
          '字段中文名': attr['字段中文名']
        }))
      })),
      relationship: editableRelationships.value.map(rel => ({
        name: rel.name,
        from: rel.from,
        to: rel.to,
        type: rel.type
      }))
    }
    
    form.json_data = JSON.stringify(updatedData, null, 2)
    parsedData.value = updatedData
    ElMessage.success('数据同步到JSON成功')
  } catch (error) {
    console.error('同步到JSON失败:', error)
    ElMessage.error('同步失败')
  }
}

// 同步JSON到表格
const handleSyncToTables = () => {
  try {
    const parsed = JSON.parse(form.json_data)
    initEditableData(parsed)
    ElMessage.success('JSON同步到表格成功')
  } catch (error) {
    ElMessage.error('JSON格式错误，无法同步')
  }
}

// 验证JSON
const handleValidateJson = () => {
  try {
    const parsed = JSON.parse(form.json_data)
    ElMessage.success('JSON格式正确')
  } catch (error) {
    ElMessage.error('JSON格式错误')
  }
}

// 处理实体变化
const handleEntityChange = () => {
  handleSyncToJson()
}

// 处理属性变化
const handleAttributeChange = () => {
  handleSyncToJson()
}

// 处理关系变化
const handleRelationshipChange = () => {
  handleSyncToJson()
}

// 添加实体
const addEntity = () => {
  editableEntities.value.push({
    name: `新实体${editableEntities.value.length + 1}`,
    attributes: []
  })
  handleSyncToJson()
}

// 删除实体
const removeEntity = (entityIndex) => {
  editableEntities.value.splice(entityIndex, 1)
  // 同时删除相关的关系
  editableRelationships.value = editableRelationships.value.filter(rel => 
    rel.from !== editableEntities.value[entityIndex]?.name && 
    rel.to !== editableEntities.value[entityIndex]?.name
  )
  handleSyncToJson()
}

// 添加属性
const addAttribute = (entityIndex) => {
  if (editableEntities.value[entityIndex]) {
    editableEntities.value[entityIndex].attributes.push({
      '字段英文名': '',
      '字段中文名': ''
    })
    handleSyncToJson()
  }
}

// 删除属性
const removeAttribute = (entityIndex, attributeIndex) => {
  if (editableEntities.value[entityIndex]) {
    editableEntities.value[entityIndex].attributes.splice(attributeIndex, 1)
    handleSyncToJson()
  }
}

// 添加关系
const addRelationship = () => {
  editableRelationships.value.push({
    name: '新关系',
    from: editableEntities.value[0]?.name || '',
    to: editableEntities.value[0]?.name || '',
    type: '1:N'
  })
  handleSyncToJson()
}

// 删除关系
const removeRelationship = (relationshipIndex) => {
  editableRelationships.value.splice(relationshipIndex, 1)
  handleSyncToJson()
}

// 提交表单
const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    
    // 验证JSON格式
    try {
      JSON.parse(form.json_data)
    } catch (error) {
      ElMessage.error('JSON格式错误，请检查后重试')
      return
    }
    
    submitLoading.value = true
    
    const submitData = {
      erName: form.title.trim(),
      description: form.description.trim(),
      erJson: JSON.parse(form.json_data.trim())
    }
    
    if (props.erModelData) {
      // 编辑模式
      submitData.erId = props.erModelData.erId
    }
    
    // TODO: 调用API保存数据
    console.log('提交数据:', submitData)
    
    ElMessage.success('保存成功')
    emit('success')
    handleClose()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('保存失败')
  } finally {
    submitLoading.value = false
  }
}

// 关闭对话框
const handleClose = () => {
  emit('update:visible', false)
  // 重置表单
  form.title = ''
  form.description = ''
  form.json_data = ''
  parsedData.value = null
  editableEntities.value = []
  editableRelationships.value = []
}

// 初始化
if (props.visible && props.erModelData) {
  initFormData()
}
</script>

<style scoped lang="scss">
.er-model-editor {
  .tables-editor {
    .editor-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      
      .label {
        font-weight: 600;
        color: #303133;
      }
      
      .editor-tools {
        display: flex;
        gap: 8px;
      }
    }
    
    .tables-content {
      margin-bottom: 24px;
      
      .entities-section,
      .relationships-section {
        margin-bottom: 24px;
        
        h6 {
          margin: 0 0 16px 0;
          color: #606266;
          font-size: 14px;
          font-weight: 600;
        }
      }
      
      .entity-table {
        margin-bottom: 20px;
        padding: 16px;
        border: 1px solid #e4e7ed;
        border-radius: 6px;
        background: #fafafa;
        
        .table-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          
          .entity-name-input {
            width: 200px;
          }
        }
        
        .attribute-table {
          margin-bottom: 12px;
        }
        
        .add-attribute {
          text-align: center;
          margin-bottom: 16px;
        }
      }
      
      .add-entity {
        text-align: center;
        margin-bottom: 24px;
      }
      
      .relationship-table {
        margin-bottom: 12px;
      }
      
      .add-relationship {
        text-align: center;
        margin-bottom: 24px;
      }
    }
    
    .json-editor {
      .editor-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;
        
        .label {
          font-weight: 600;
          color: #303133;
        }
        
        .editor-tools {
          display: flex;
          gap: 8px;
        }
      }
    }
  }
}

.no-padding {
  :deep(.el-form-item__content) {
    padding-left: 0 !important;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
