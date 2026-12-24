import { useMutation } from '@tanstack/react-query';

import { endSession } from '../api/setup-auth';

export function useLogout() {
  return useMutation({ mutationFn: endSession });
}
