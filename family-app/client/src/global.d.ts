// Global type declarations to fix React 19 + react-icons compatibility
declare module 'react-icons/*' {
  import { FC, ComponentType } from 'react';
  const Icon: FC<any> | ComponentType<any>;
  export default Icon;
  export const [IconName]: FC<any> | ComponentType<any>;
}
