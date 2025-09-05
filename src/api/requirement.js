import request from '../utils/request'

// 获取需求列表
export const getRequirementList = (params) => {
  return request({
    url: '/api/requirement/query',
    method: 'post',
    data: params
  })
}

// 获取需求详情
export const getRequirement = (requirementId) => {
  return request({
    url: `/api/requirements/${requirementId}`,
    method: 'get'
  })
}

// 更新需求
export const updateRequirement = (requirementId, data) => {
  return request({
    url: `/api/requirements/${requirementId}`,
    method: 'put',
    data
  })
}

// 生成ER模型
export const generateERModel = (requirementId) => {
  return request({
    url: '/api/er/generate',
    method: 'post',
    data: { requirementId }
  })
}

// 修改需求
export const editRequirement = (data) => {
  return request({
    url: '/api/requirement/edit',
    method: 'put',
    data
  })
}

// 更新需求到仓库
export const updateRequirementToRepository = (requirementId, data) => {
  return request({
    url: `/api/requirements/${requirementId}/update`,
    method: 'put',
    data
  })
}
