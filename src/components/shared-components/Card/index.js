import { Card as AntdCard } from 'antd';

const Card = ({ ...rest }) => {
  return <AntdCard style={{ marginBottom: 20 }} {...rest} />;
};

export default Card;
