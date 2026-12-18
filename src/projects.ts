type StepText = [label: string, title: string, body: string]
type Step = { ko: StepText, en: StepText }
function step(label: string, title: string, body: string, name: string, heading: string, text: string): Step {
  return { ko:[label,title,body], en:[name,heading,text] }
}

type Project = {
  name: [string,string]
  stack: string
  intro: [string,string]
  subtitle: [string,string]
  question: [string,string]
  decision: [string,string]
  steps: [Step,Step,Step,Step,Step]
}

export const projects = {
  'gdpval-realworks': {
    name: ['GDPVal','RealWorks'],
    stack: 'YAML · GitHub Actions · LLM',
    intro: ['220개 실무 과제를 반복 실행하는 파이프라인을 설계했습니다. 제출 파일 검증과 채점을 분리하고, 점수와 비용을 비교하는 대시보드를 만들었습니다.', 'I built a pipeline to run 220 real-world tasks, separated file validation from grading and developed a dashboard to compare scores and costs.'],
    subtitle: ['실무 과제용 LLM 평가 파이프라인','An LLM evaluation pipeline for real work'],
    question: ['왜 파일 검증과 채점을|분리했을까?', 'Why separate validation|from grading?'],
    decision: ['220개 실무 과제를 반복 실행할 때, 제출 파일의 형식 오류와 답변의 품질을 구분할 필요가 있었습니다.', 'A formatting error and a poor answer tell different stories. I needed to distinguish the two across 220 professional tasks.'],
    steps: [
      step('실험 설정', '모델과 실험 조건을 한 곳에', '비교할 모델과 실행 조건을 YAML 파일에 담았습니다. 같은 과제를 다른 모델로 실행할 때는 설정만 바꾸면 됩니다.',
        'Configure', 'One definition for each experiment', 'I defined the model and run settings in YAML so I could change one condition and repeat the same tasks.'),
      step('과제 실행', '답변 대신 실제 파일을 만드는 과제', '9개 산업, 44개 직종의 실무 과제 220개를 반복 실행하도록 구성했습니다. 과제마다 모델이 만든 문서와 실행 기록을 함께 남겼습니다.',
        'Run tasks', 'Delivering files, not just answers', 'I built a repeatable workflow for 220 tasks across 44 occupations in nine sectors. Each run keeps the files the model produced alongside its execution record.'),
      step('파일 검증', '파일 검증과 채점을 분리한 이유', '제출 파일이 있어도 내용이 틀릴 수 있습니다. 파일이 정상인지 확인하는 단계와 업무 요구사항을 충족했는지 채점하는 단계를 분리했습니다.',
        'Validate', 'Why separate validation from grading?', 'A valid file can still contain the wrong answer. I separated checks for missing or invalid files from grading the actual work against the brief.'),
      step('채점', '모델의 자체 검토와 외부 평가 구분', '모델은 자신이 만든 파일을 검토하고 작업을 다시 시도할 수 있습니다. 이 결과와 별도로, 과제별 평가 기준에 따라 외부 채점 결과를 기록했습니다.',
        'Grade', 'Self-review and independent grading', 'The model can review its own work and retry. I recorded the separate rubric-based evaluation independently of that self-review.'),
      step('결과 비교', '점수에서 개별 산출물까지', '대시보드에서 점수와 실행 비용을 비교하고, 차이가 난 과제의 제출 파일과 재시도 기록을 확인할 수 있게 했습니다.',
        'Compare', 'From a score to the underlying file', 'I built a dashboard for comparing scores and run costs, then tracing a difference back to the submitted files and retries for each task.'),
    ],
  },
  'foundry-iq': {
    name: ['Foundry','IQ'],
    stack: 'Azure AI Search · MCP · Fabric Ontology',
    intro: ['Azure AI Search에 MCP 서버와 Fabric 온톨로지를 연결한 Microsoft 공식 샘플을 개발했습니다. 답변의 근거를 원본별로 검증하는 절차를 자동화했습니다.', 'I built a Microsoft sample integrating Azure AI Search with MCP and Fabric Ontology and automated the checks for evidence behind each answer.'],
    subtitle: ['실시간 지식 검색과 답변 근거 검증','Live retrieval and evidence checks'],
    question: ['한 답변에 섞인 근거를|어떻게 추적할까?', 'Which source supports|each answer?'],
    decision: ['문서 검색 결과와 실시간 조회 결과를 함께 쓰면 답변만으로는 어떤 원본을 참고했는지 알기 어렵습니다. 원본별 검색 결과를 답변과 대조하는 절차를 샘플에 포함했습니다.', 'An answer alone cannot tell us which material came from indexed documents or a live lookup. I added a check against the evidence from each source.'],
    steps: [
      step('인덱스','기존 문서 검색에서 출발','Azure AI Search의 기존 인덱스를 기반으로 실시간 원본을 추가하는 예제를 구성했습니다.','Index','Start from an existing index','I built the sample around an existing Azure AI Search index.'),
      step('원본 연결','MCP 서버를 지식 원본으로 연결','기존 문서에 없는 정보를 질의 시점에 조회할 수 있도록 MCP 서버를 연결했습니다.','MCP','Connect an MCP server','I connected an MCP server to retrieve information outside the index at query time.'),
      step('온톨로지','Fabric 온톨로지 연동','Fabric에 정의한 개체와 관계를 검색에 활용하도록 온톨로지를 별도 지식 원본으로 추가했습니다.','Fabric','Integrate Fabric Ontology','I added a separate knowledge source for the entities and relationships defined in Fabric.'),
      step('검색','원본별 검색 결과 구분','기존 인덱스와 실시간 지식 원본에서 가져온 자료를 구분해 확인하는 과정을 구현했습니다.','Retrieve','Inspect each source','I made it possible to inspect which results came from the index and which came from live sources.'),
      step('검증','답변의 근거 검증 자동화','생성된 답변의 근거를 각 원본이 반환한 자료와 대조하는 검증 절차를 자동화했습니다.','Verify','Automate evidence checks','I automated checks that trace an answer to the material retrieved from each source.'),
    ],
  },
  'finance-rag': {
    name: ['Finance','RAG'],
    stack: 'OpenSearch · SageMaker · RAG',
    intro: ['한국어 금융 FAQ를 벡터로 검색하고 그 결과를 모델에 전달하는 챗봇을 구현했습니다. 2023년 시제품을 이듬해 AWS Samples 실습으로 확장했습니다.', 'I built a Korean FAQ chatbot that passes retrieved documents to a model. I expanded the 2023 prototype into an AWS Samples workshop the following year.'],
    subtitle: ['한국어 금융 FAQ 검색·생성 실습','Retrieval for Korean financial FAQs'],
    question: ['금융 FAQ를 답변에|어떻게 연결할까?', 'How does an FAQ|inform an answer?'],
    decision: ['모델이 답변을 만들기 전에 어떤 문서가 선택됐는지 확인할 수 있어야 합니다. 검색은 OpenSearch에, 답변 생성은 SageMaker 모델에 맡겼습니다.', 'The workshop makes the retrieved context visible before generation. OpenSearch finds relevant documents and a model on SageMaker uses them to answer.'],
    steps: [
      step('문서 준비','금융 FAQ 시제품에서 실습으로','2023년 개발한 한국어 FAQ 챗봇을 바탕으로 AWS Samples 실습을 구성했습니다.','Prepare','From prototype to workshop','I adapted the 2023 Korean FAQ chatbot for an AWS Samples workshop.'),
      step('색인','금융 문서 벡터 색인','질문과 관련된 내용을 찾을 수 있도록 문서를 임베딩하고 OpenSearch에 색인했습니다.','Index','Build a vector index','I embedded financial documents and indexed them in OpenSearch for retrieval.'),
      step('검색','질문에 가까운 문서 검색','한국어 질문에 맞는 문서를 OpenSearch에서 벡터 검색으로 찾는 코드를 구현했습니다.','Retrieve','Find relevant passages','I implemented vector search over the indexed documents for questions in Korean.'),
      step('배포 확인','추론 엔드포인트 상태 점검','검색 결과를 모델에 전달하기 전에 SageMaker 엔드포인트의 배포 상태를 확인할 수 있도록 했습니다.','Endpoint','Check deployment status','I added a way to check the SageMaker endpoint before sending the retrieved context.'),
      step('생성','검색 결과로 답변 생성','질문과 검색된 문서를 SageMaker 모델에 함께 전달해 금융 FAQ에 답하는 실습을 완성했습니다.','Answer','Answer from the FAQ','I passed the question and retrieved documents to the model together to generate an answer.'),
    ],
  },
  sagemaker: {
    name: ['SageMaker','QLoRA'],
    stack: 'QLoRA · SageMaker · DJL',
    intro: ['4비트 모델에 LoRA 어댑터를 학습하는 코드를 개발했습니다. 로컬 추론 검증부터 SageMaker 훈련 작업과 DJL 배포까지 하나의 실습으로 연결했습니다.', 'I wrote the code to train a LoRA adapter on a 4-bit model, then connected local inference checks to SageMaker training and DJL deployment.'],
    subtitle: ['4비트 모델 학습과 추론 배포','Fine-tuning and serving a 4-bit model'],
    question: ['로컬에서 검증한 모델을|어떻게 배포할까?', 'How does a local test|reach deployment?'],
    decision: ['학습이 끝났다고 모델을 바로 호출할 수 있는 것은 아닙니다. 로컬에서 학습과 추론을 확인한 뒤, 같은 절차를 SageMaker 훈련 작업과 DJL 서빙으로 연결했습니다.', 'A trained adapter is not a serving endpoint. The workshop verifies training and inference locally before moving to SageMaker jobs and DJL serving.'],
    steps: [
      step('지시문','학습 데이터 형식 변환','지시문과 응답을 모델의 학습 입력 형식으로 변환하는 예제를 작성했습니다.','Format','Format instructions','I converted instruction and response pairs into training inputs.'),
      step('양자화','4비트 기반 모델 준비','전체 가중치를 다시 학습하는 대신 4비트로 양자화한 모델을 기반으로 실습을 설계했습니다.','Quantize','Prepare the base model','I used a 4-bit base model rather than retraining all weights.'),
      step('어댑터','LoRA 어댑터 학습과 추론 검증','LoRA 어댑터를 학습하고 로컬에서 모델의 응답을 점검하는 코드를 구현했습니다.','LoRA','Train and test the adapter','I built the LoRA training example and added local inference checks for the adapted model.'),
      step('훈련 작업','SageMaker 훈련 작업 구성','로컬에서 확인한 학습 과정을 SageMaker 훈련 작업으로 실행할 수 있도록 구성했습니다.','Train','Run on SageMaker','I converted the local training workflow into a SageMaker training job.'),
      step('서빙','DJL 기반 추론 배포','훈련 결과를 DJL로 서빙하고 추론 요청을 보내는 단계까지 실습에 연결했습니다.','Serve','Serve with DJL','I extended the lab through DJL deployment and inference requests.'),
    ],
  },
  hadoop: {
    name: ['Data & AI','Platform'],
    stack: 'Hadoop · Java · Kubernetes · Katib · gRPC',
    intro: ['컨테이너 기반 멀티테넌트 분석 환경을 설계하고, Kubernetes와 Katib 기반 모델 학습 엔진 및 공통 라이브러리 개발을 이끌었습니다.', 'I designed containerized, multi-tenant analytics environments and led development of a model training engine and shared libraries using Kubernetes and Katib.'],
    subtitle: ['멀티테넌트 분석 환경과 모델 학습 엔진','Multi-tenant analytics and model training'],
    question: ['여러 팀의 분석과 학습을|어떻게 지원할까?', 'How can teams share|one platform?'],
    decision: ['팀마다 분석 환경은 달라도 클러스터 관리와 모델 학습에 필요한 기능은 같았습니다. 테넌트별 환경은 컨테이너로 분리하고, 클러스터 관리 API와 모델 학습 엔진은 여러 팀이 함께 쓰도록 설계했습니다.', 'Teams needed different analytics environments but shared the same cluster management and training needs. I isolated each tenant in containers and designed shared cluster APIs and a model training engine.'],
    steps: [
      step('테넌트','분석 환경의 경계 설계','여러 팀이 플랫폼을 사용하더라도 테넌트마다 별도 환경에서 분석하도록 구조를 설계했습니다.','Tenants','Define tenant boundaries','I designed a separate analytics environment for each tenant on the shared platform.'),
      step('관리 API','클러스터 생성 요청의 비동기 처리','클러스터 생성과 자원 관리 요청을 비동기로 처리하는 API를 Java 마이크로서비스로 구현했습니다.','API','Manage clusters asynchronously','I built asynchronous Java microservice APIs for cluster creation and resource management.'),
      step('모델 학습','Kubernetes 기반 학습 엔진 개발','Kubernetes에서 모델 학습 작업을 실행하는 코어 엔진과 공통 라이브러리의 설계·개발을 이끌었습니다.','Training','Run training jobs on Kubernetes','I led the design and development of the core training engine and shared libraries for running model training jobs on Kubernetes.'),
      step('튜닝','Katib으로 하이퍼파라미터 탐색','Katib으로 하이퍼파라미터를 바꿔 가며 모델 학습을 반복하는 과정을 자동화했습니다.','Tuning','Tune hyperparameters with Katib','I used Katib to automate repeated training runs with different hyperparameters.'),
      step('배포 연계','학습 결과를 배포 단계로 전달','gRPC로 마이크로서비스를 연결해 학습과 튜닝 결과를 배포 단계로 전달하는 파이프라인을 구현했습니다.','Handoff','Pass training results to deployment','I connected microservices over gRPC to pass training and tuning results to the deployment stage.'),
    ],
  },
  'masking-engine': {
    name: ['Masking','Engine'],
    stack: 'Java · Singleton · API',
    intro: ['마스킹 규칙을 관리하는 데이터 구조와 Java 싱글톤 캐시를 설계했습니다. 웹과 모바일에서 함께 쓰는 패턴별 처리 함수와 공통 API를 개발했습니다.', 'I designed the masking rule schema and Java singleton cache, then implemented pattern handlers and a shared API for web and mobile.'],
    subtitle: ['통신 앱의 Java 공통 마스킹 엔진','A shared Java masking engine'],
    question: ['화면을 고치지 않고|규칙을 바꾸려면?', 'How can rules change|without UI edits?'],
    decision: ['가입자 2천만 명대 통신사의 웹과 모바일 화면마다 처리 로직을 두면 같은 규칙을 여러 번 수정해야 합니다. 규칙을 데이터로 분리하고 공통 API로 적용하게 했습니다.', 'For a carrier with more than 20 million subscribers, duplicating rules across web and mobile would mean repeating every change. I separated rule data from screen code.'],
    steps: [
      step('규칙 정의','규칙과 패턴의 데이터 구조 재설계','마스킹 규칙과 적용할 패턴을 화면 코드와 분리해 관리하도록 데이터베이스 구조를 다시 설계했습니다.','Rules','Redesign the rule schema','I redesigned the database schema to keep masking rules and patterns independent of screen code.'),
      step('처리 함수','패턴별 마스킹 로직 구현','각 패턴에 따라 표시할 부분과 가릴 부분을 처리하는 함수를 직접 개발했습니다.','Patterns','Implement pattern handlers','I wrote the functions that determine which parts of each value to display or mask.'),
      step('캐시','Java 싱글톤 캐시 설계','한 애플리케이션 안에서 여러 화면이 동일한 규칙을 참조하도록 싱글톤 캐시에 규칙을 두었습니다.','Cache','Design the Java singleton cache','I used a singleton cache so screens in an application instance could read the same rules.'),
      step('공통 API','화면별 중복 코드 제거','웹과 모바일에서 같은 방식으로 규칙을 읽고 적용할 수 있도록 공통 API를 개발했습니다.','API','Share the implementation','I built a shared API for reading and applying rules across web and mobile clients.'),
      step('화면 적용','화면 코드와 정책 변경 분리','개발팀이 개별 화면을 수정하지 않고 변경된 마스킹 규칙을 적용할 수 있게 했습니다.','Display','Decouple policy from screens','The teams could apply changed rules without modifying individual screens.'),
    ],
  },
  'mobile-billing': {
    name: ['Mobile','Billing'],
    stack: 'Android · Web · API · Push',
    intro: ['T 스마트청구서의 Android와 웹 화면이 주고받는 데이터 형식을 설계했습니다. 공통 암복호화 모듈과 푸시 알림 처리 로직도 개발했습니다.', 'I designed the Android-to-web interface for T Smart Bill and built shared encryption, decryption and push notification handlers.'],
    subtitle: ['모바일 청구서 앱의 Android·웹 연동','Connecting Android and web views'],
    question: ['웹 화면과 Android가|데이터를 주고받으려면?', 'How should Android|talk to web views?'],
    decision: ['청구서 앱에서는 여러 웹 화면이 Android 기능을 사용했습니다. 화면마다 데이터 처리 코드를 따로 두지 않도록 앱과 웹 사이의 데이터 형식을 정하고 암복호화를 공통 모듈로 분리했습니다.', 'Several web views in the billing app needed Android features. I defined a common message format and moved data handling and encryption out of individual screens.'],
    steps: [
      step('인터페이스','앱과 웹의 통신 규약 설계','Android와 웹 화면 사이에 어떤 형식으로 데이터를 주고받을지 정의했습니다.','Interface','Define the interface','I specified the format of messages exchanged between Android and the web views.'),
      step('데이터','여러 화면의 데이터 처리 통합','화면마다 반복되는 데이터 처리 기능을 공통 모듈에 구현했습니다.','Data','Share data handling','I implemented the data processing that multiple screens had in common in one module.'),
      step('암복호화','공통 암복호화 모듈 개발','여러 화면에서 같은 방식으로 데이터를 암호화하고 복호화하도록 공통 함수를 개발했습니다.','Crypto','Centralize encryption and decryption','I wrote shared functions so each screen could encrypt and decrypt data consistently.'),
      step('서버 API','서버 API 연동','청구서 앱에서 서버와 데이터를 주고받도록 API를 연동했습니다.','API','Connect server APIs','I integrated the billing app with the server APIs.'),
      step('푸시','알림 수신 처리','앱에서 서버의 푸시 알림을 받아 처리하는 로직을 개발했습니다.','Push','Handle notifications','I built the app logic for handling incoming push notifications.'),
    ],
  },
  'iot-control': {
    name: ['IoT','Control'],
    stack: 'IoT · Messaging · API',
    intro: ['통신사 매장의 상담·개통 화면에서 함께 쓰는 기기 제어 모듈을 설계했습니다. 기기와 실시간으로 메시지를 주고받는 기능을 구현하고 인증 API를 연동했습니다.', 'I designed device controls shared by sales and activation screens in telecom stores. I implemented real-time messaging and integrated the authentication API.'],
    subtitle: ['통신 매장 기기 제어와 실시간 메시징','Real-time device control in stores'],
    question: ['여러 화면에서 기기를|어떻게 제어할까?', 'How can screens|share device controls?'],
    decision: ['매장 직원은 상담과 개통 과정에서 서로 다른 화면으로 같은 기기를 제어합니다. 제어 로직을 화면에서 분리하고 여러 화면이 하나의 모듈을 호출하도록 설계했습니다.', 'Staff used different screens to control the same devices during sales and activation. I moved the control logic into a module shared by both workflows.'],
    steps: [
      step('화면','공통 제어 기능 구분','상담과 개통 화면에서 함께 사용할 기기 제어 기능을 구분했습니다.','Screens','Identify common operations','I identified device controls shared by sales and activation screens.'),
      step('모듈','기기 제어 로직 분리','화면 코드와 기기 제어 로직을 분리해 다른 화면에서도 재사용할 수 있게 했습니다.','Module','Isolate device controls','I separated device controls from screen code so other screens could reuse them.'),
      step('메시징','기기와 실시간 메시지 송수신','서비스에서 기기로 메시지를 보내고 기기의 응답을 받는 기능을 구현했습니다.','Messages','Exchange messages in real time','I implemented real-time communication so the service could send messages to devices and receive responses.'),
      step('인증','서비스 인증 연동','기기 제어 기능에 서비스 인증 API를 연결했습니다.','Auth','Integrate authentication','I integrated the service authentication API with the device controls.'),
      step('재사용','상담·개통 화면에 공통 모듈 적용','상담과 개통 화면에서 같은 모듈로 기기를 제어할 수 있게 했습니다.','Reuse','Use one module across screens','I connected both sales and activation screens to the same device control module.'),
    ],
  },
  'telecom-api': {
    name: ['Telecom','API'],
    stack: 'API · DB · Authentication',
    intro: ['통신 가입 정보를 조회할 때 서버 호출과 DB 조회가 이어지는 순서를 분석해 요청 처리 흐름을 다시 설계했습니다. 인증 모듈을 구현하고 서비스 간 연동을 검증했습니다.', 'I traced service calls and database queries to redesign the subscription lookup API. I built the authentication module and tested the integration across services.'],
    subtitle: ['통신 가입 정보 조회 API와 인증 모듈','Subscription lookup and authentication'],
    question: ['가입 정보 조회 요청은|어떤 경로를 거칠까?', 'What happens during|a subscription lookup?'],
    decision: ['하나의 조회 요청이 여러 서버와 데이터베이스를 거쳤습니다. 서버 호출과 DB 접근을 하나의 흐름으로 분석하고, 서비스 간 요청과 응답이 맞물리는 지점을 연동 테스트로 확인했습니다.', 'A single lookup involved several servers and database queries. I traced them as one sequence and tested the request and response at each service boundary.'],
    steps: [
      step('호출','서버 간 호출 순서 분석','실시간 가입 정보 조회 요청이 서버 사이를 이동하는 순서를 분석했습니다.','Calls','Trace service calls','I traced the server calls involved in a real-time subscription lookup.'),
      step('DB 조회','데이터베이스 접근 흐름 파악','서버 호출 순서와 대조해 각 단계에서 DB에 접근하는 시점을 파악했습니다.','Queries','Map database queries','I matched database queries to the corresponding service calls.'),
      step('API 설계','실시간 API 처리 흐름 재설계','호출과 조회 순서를 바탕으로 API 요청을 처리하는 흐름을 다시 설계했습니다.','API','Redesign request processing','I used the call and query sequence to redesign how the API processed requests.'),
      step('인증','인증 모듈 구현','가입 정보 조회 서비스에서 사용하는 인증 모듈을 개발했습니다.','Auth','Build authentication','I implemented the authentication module for the lookup service.'),
      step('검증','서비스 간 요청·응답 검증','연동 테스트로 서비스가 주고받는 요청과 응답을 검증했습니다.','Test','Verify service integration','I ran integration tests to check the requests and responses exchanged by the services.'),
    ],
  },
} satisfies Record<string,Project>

export type ProjectId = keyof typeof projects
export function projectPeriod(id: ProjectId | undefined, year: number) {
  return id === 'hadoop' ? '2017–2018' : year
}

export function projectPath(id: ProjectId) {
  return 'projects/' + id + '/'
}
