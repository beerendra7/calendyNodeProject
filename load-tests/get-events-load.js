import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 10 },
    { duration: '20s', target: 20 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'],
  },
};

export default function () {
  const baseUrl = 'http://localhost:3001';
  const endpoint = '/api/v1/eventTypes/all';
  const userId =  1;

  const params = {
    headers: {
      'x-user-id': userId,
      // Uncomment if userAuth checks a JWT token instead of x-user-id:
      // Authorization: `Bearer ${__ENV.TOKEN || ''}`,
    },
  };

  const res = http.get(`${baseUrl}${endpoint}`, params);

  if (res.status !== 200 && __VU === 1 && __ITER === 0) {
    console.log(`Status: ${res.status} | Body: ${res.body}`);
  }

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response has body': (r) => r.body && r.body.length > 0,
  });

  sleep(1);
}