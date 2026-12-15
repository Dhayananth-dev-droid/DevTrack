import { cloneMock, mockDelay } from './mockUtils'
import { COMMUNITY_DATA } from '../mocks/community'
import { DEVELOPER_PROFILES, buildOwnDeveloperProfile, type OwnProfileContext } from '../mocks/developers'
import type { CommunityData, DeveloperProfile } from '../types'

export const communityService = {
  async getCommunityData(): Promise<CommunityData> {
    await mockDelay(260)
    return cloneMock(COMMUNITY_DATA)
  },

  async getDeveloperProfile(handle: string, ownContext?: OwnProfileContext): Promise<DeveloperProfile | null> {
    await mockDelay(220)
    const key = handle.toLowerCase()

    if (ownContext && key === ownContext.username.toLowerCase()) {
      return cloneMock(buildOwnDeveloperProfile(ownContext))
    }

    const profile = DEVELOPER_PROFILES[key]
    return profile ? cloneMock(profile) : null
  },
}
