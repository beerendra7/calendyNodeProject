import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 2,
  duration: '15s',
  thresholds: {
    http_req_failed: ['rate<0.01'],   // Less than 1% failed HTTP requests
    http_req_duration: ['p(95)<400'], // 95% of requests under 400ms
  },
};

export default function () {
  const baseUrl =  'http://localhost:3001';
  const res = http.get(`${baseUrl}/health`);

  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  sleep(1);
}