import { entries, type Entry } from './archive'

function record(id: NonNullable<Entry['project'] | Entry['milestone']>) {
  const entry = entries.find(item => (item.milestone ?? item.project) === id)
  if (!entry) throw new Error('Missing skill record: ' + id)
  return entry
}

export const skills = {
  Deblurring: {
    entry: record('deblurring'), position: [12, 30],
    ko: ['깊이 기반 영상 디블러링', '영역별 점 확산 함수를 추정하고 흐려진 영상을 복원하는 알고리즘 개발을 주도했습니다.'],
    en: ['Depth-based image deblurring', 'I led development of an algorithm that estimates local blur and restores each region of an image.']
  },
  Java: {
    entry: record('masking-engine'), position: [11, 58],
    ko: ['통신 앱 공통 마스킹 엔진', 'Java 싱글톤 캐시로 마스킹 규칙을 관리하는 공통 API를 설계하고 구현했습니다.'],
    en: ['A shared masking engine', 'I designed a Java API that reads masking rules from a singleton cache for web and mobile screens.']
  },
  Android: {
    entry: record('mobile-billing'), position: [12, 84],
    ko: ['모바일 청구서 앱', 'Android와 웹 사이의 데이터 형식을 설계하고 공통 암복호화 모듈과 푸시 알림 처리를 구현했습니다.'],
    en: ['Mobile billing app', 'I designed the Android-to-web interface and built shared encryption and push notification handlers.']
  },
  IoT: {
    entry: record('iot-control'), position: [29, 41],
    ko: ['통신 매장 기기 제어', '상담·개통 화면에서 함께 쓰는 기기 제어 모듈을 설계하고 실시간 메시징을 구현했습니다.'],
    en: ['In-store device controls', 'I designed a shared control module for sales and activation screens and built real-time messaging with devices.']
  },
  API: {
    entry: record('telecom-api'), position: [30, 64],
    ko: ['통신 가입 정보 조회 API', '서버 호출과 DB 조회 순서를 분석해 요청 처리 흐름을 재설계하고 인증 모듈을 개발했습니다.'],
    en: ['Subscription lookup API', 'I traced service calls and queries, redesigned request processing and built the authentication module.']
  },
  Spring: {
    entry: record('spring'), position: [32, 87],
    ko: ['Spring Boot 비동기 작업 처리', 'Vert.x 비동기 서비스와 MyBatis 데이터 접근 계층을 연결하는 공개 예제를 만들었습니다.'],
    en: ['Async workers in Spring Boot', 'I built a public example connecting a Vert.x service to a MyBatis data layer.']
  },
  Hadoop: {
    entry: record('hadoop'), position: [50, 78],
    ko: ['Data & AI Platform', '컨테이너 기반 멀티테넌트 분석 환경을 설계하고 Hadoop 클러스터 자원을 관리하는 비동기 Java API를 개발했습니다.'],
    en: ['Data & AI Platform', 'I designed containerized, multi-tenant analytics environments and built asynchronous Java APIs for Hadoop cluster resources.']
  },
  Kubernetes: {
    entry: record('training'), position: [46, 46],
    ko: ['Data & AI Platform', 'Kubernetes 기반 모델 학습 엔진과 공통 라이브러리의 설계·개발을 이끌고 Katib으로 하이퍼파라미터 튜닝을 자동화했습니다.'],
    en: ['Data & AI Platform', 'I led the development of a Kubernetes training engine and shared libraries, and automated hyperparameter tuning with Katib.']
  },
  gRPC: {
    entry: record('training'), position: [28, 18],
    ko: ['모델 학습 파이프라인', 'gRPC로 서비스를 연결하고 모델 학습과 튜닝을 반복한 뒤 결과를 배포 단계로 넘기는 파이프라인을 구현했습니다.'],
    en: ['Model training pipeline', 'I used gRPC to connect services and built a pipeline from repeated training and tuning to deployment.']
  },
  QLoRA: {
    entry: record('sagemaker'), position: [56, 12],
    ko: ['4비트 LLM 미세 조정', '지시문 데이터를 변환하고 4비트 모델에 LoRA 어댑터를 학습하는 실습을 개발했습니다.'],
    en: ['4-bit LLM fine-tuning', 'I built examples that format instruction data and train LoRA adapters on a 4-bit model.']
  },
  SageMaker: {
    entry: record('sagemaker'), position: [72, 62],
    ko: ['LLM 학습과 추론 배포', 'QLoRA 미세 조정부터 SageMaker 학습 작업과 DJL 기반 모델 서빙까지 실습으로 구현했습니다.'],
    en: ['LLM training and serving', 'I built a workshop that takes QLoRA fine-tuning through SageMaker training jobs to DJL model serving.']
  },
  RAG: {
    entry: record('finance-rag'), position: [88, 41],
    ko: ['금융 FAQ 검색 챗봇', 'OpenSearch 검색 결과를 SageMaker 모델로 전달하는 한국어 금융 FAQ 챗봇 실습을 개발했습니다.'],
    en: ['Financial FAQ chatbot', 'I built a Korean finance workshop that passes OpenSearch results to a model on SageMaker.']
  },
  'Foundry IQ': {
    entry: record('foundry-iq'), position: [82, 14],
    ko: ['실시간 지식 검색과 검증', 'Azure AI Search에 MCP와 Fabric을 연결하고 답변의 출처를 검증하는 공식 샘플을 개발했습니다.'],
    en: ['Live knowledge retrieval', 'I built a Microsoft sample that connects Azure AI Search to MCP and Fabric and verifies answer sources.']
  },
  GDPval: {
    entry: record('gdpval-realworks'), position: [84, 84],
    ko: ['실무 과제 LLM 벤치마크', '220개 실무 과제를 반복 실행하는 파이프라인과 모델별 점수와 비용을 비교하는 대시보드를 개발했습니다.'],
    en: ['Real-world LLM benchmark', 'I designed a pipeline for 220 professional tasks and built a dashboard to compare scores and costs.']
  }
} as const

export type Skill = keyof typeof skills
export type Mode = 'Layers' | 'Journey' | 'Network'
export type Selection = { mode: Mode, skill: Skill }

export function ribbonHeight(t: number, front: boolean) {
  return .165 + t*.395 + .018*Math.cos(12*t) + t*(front ? .105 : -.105)*Math.sin(t*12.3-1.1)
}

export const nodes = Object.keys(skills) as Skill[]
export const milestones: Skill[] = ['Deblurring', 'Java', 'Android', 'IoT', 'Hadoop', 'Kubernetes', 'SageMaker', 'Foundry IQ']
export const softwareSkills: Skill[] = ['Java', 'Android', 'IoT', 'API']
export const layers: { name: string, tech: Skill[] }[] = [
  {name: 'Research', tech: ['Deblurring']},
  {name: 'Software', tech: [...softwareSkills, 'Spring']},
  {name: 'Data & AI Platform', tech: ['Kubernetes', 'gRPC', 'Hadoop']},
  {name: 'Machine Learning', tech: ['SageMaker', 'RAG', 'QLoRA']},
  {name: 'AI Agents', tech: ['Foundry IQ', 'GDPval']}
]

// Related skills, not runtime dependencies between the projects.
export const edges: [Skill, Skill][] = [
  ['Java','Android'], ['Android','API'], ['IoT','API'], ['Java','API'], ['API','Spring'], ['API','gRPC'],
  ['Deblurring','Java'], ['Deblurring','QLoRA'], ['Java','Spring'], ['Java','Hadoop'],
  ['Java','gRPC'], ['Spring','Hadoop'], ['Spring','gRPC'], ['Hadoop','Kubernetes'],
  ['gRPC','Kubernetes'], ['Kubernetes','SageMaker'], ['Hadoop','SageMaker'],
  ['QLoRA','SageMaker'], ['SageMaker','RAG'], ['SageMaker','GDPval'],
  ['RAG','Foundry IQ'], ['Foundry IQ','GDPval'], ['RAG','GDPval'], ['QLoRA','GDPval']
]
