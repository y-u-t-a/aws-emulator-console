import { execSync } from 'node:child_process'
import { setTimeout as sleep } from 'node:timers/promises'
import { CONTAINER_NAME, E2E_PORT } from '../../playwright.config'

const DOCKER_CMD = process.env.DOCKER_CMD ?? 'docker'
const READY_TIMEOUT_MS = 30_000

// コンテナ起動直後は Floci がリクエストを受け付けないため、HTTP で応答するまで待つ
async function waitForFloci() {
  const deadline = Date.now() + READY_TIMEOUT_MS
  while (Date.now() < deadline) {
    try {
      await fetch(`http://localhost:${E2E_PORT}`)
      return
    } catch {
      await sleep(200)
    }
  }
  throw new Error(`Floci が ${READY_TIMEOUT_MS / 1000} 秒以内に起動しませんでした`)
}

export default async function globalSetup() {
  execSync(`${DOCKER_CMD} run -d --name ${CONTAINER_NAME} -p ${E2E_PORT}:4566 floci/floci:latest`)
  await waitForFloci()
}
